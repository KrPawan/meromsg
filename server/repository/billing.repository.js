import { PaymentRepository } from ".";
import Database from "../db-config/database";
import { Billing } from "../models";
import FeesRepository from "./fees.repository";
import StudentRepository from "./student.repository";

export default class BillingRepository {

    constructor(user) {
        this.billingTable = new Database(Billing, user);
        this.user = user;
        this.feeRepository = new FeesRepository(user);
        this.studentRepository = new StudentRepository(user);
        this.paymentRepository = new PaymentRepository(user);
    }

    async getStudentPendingBill(studentId) {
        return await this.billingTable.fetchAsync({ [Database.Operators.AND]: [{ "studentId": { [Database.Operators.EQUALS]: studentId } }, { "status": { [Database.Operators.IN]: ["unpaid", "partial"] } }] })
    }

    async getBillingDetails(studentId) {
        let currentBill = await this.billingTable.singleOrDefault({ [Database.Operators.AND]: [{ "generatedOn": { [Database.Operators.EQUALS]: this.todayDate() } }, { "studentId": { [Database.Operators.EQUALS]: studentId } }] });
        let student = await this.studentRepository.getStudentAsync(studentId);
        const classFees = await this.feeRepository.getClassFeeStructuresAsync(student.classId);

        classFees.feeStructures = classFees.feeStructures.length > 0 ? classFees.feeStructures : classFees.feeComponents;
        classFees.feeStructures = classFees.feeStructures.filter(fs => (fs.payFrequency != "quaterly" && fs.payFrequency != "halfyearly") || ((fs.payFrequency == "quaterly" || fs.payFrequency == "halfyearly") && fs.occurances.includes(String((new Date()).getMonth() + 1))));

        if (!currentBill) {
            let totalAmount = 0;
            classFees.feeStructures.forEach(fs => {
                totalAmount += (+(fs.amount ?? 0));
            })

            currentBill = {
                studentId: studentId,
                totalAmount: totalAmount,
                status: "unpaid",
                generatedOn: this.todayDate(),
                feeComponents: JSON.stringify(classFees.feeStructures),

            }

            await this.billingTable.insertAsync(currentBill);

            const pendingBills = await this.getStudentPendingBill(studentId);
            const partialPayments = await this.paymentRepository.getPaymentDetails(pendingBills.map(bill => bill.id));

            let totalPendingAmount = 0;
            pendingBills.forEach(bill => {
                totalPendingAmount += (+bill.totalAmount);
            });


            let partialPaidAmount = 0;
            partialPayments.forEach(pp => {
                partialPaidAmount += (+pp.subTotal);
            });

            student.dueAmount = totalPendingAmount - partialPaidAmount;
            await this.studentRepository.updateStudentAsync(student.id, student);
        }

        currentBill.feeStructures = classFees.feeStructures.length > 0 ? classFees.feeStructures : classFees.feeComponents;
        currentBill.feeComponents = classFees.feeComponents;
        currentBill.previousDues = (+student.dueAmount) - (+currentBill.totalAmount);
        return currentBill;
    }

    async payStudentBill(studentId, payment) {
        if (payment.amountReceived < payment.total) {
            payment.subTotal = payment.amountReceived;
            payment.total = payment.amountReceived;
        }

        const pendingBills = await this.getStudentPendingBill(studentId);
        const partialPayments = await this.paymentRepository.getPaymentDetails(pendingBills.map(bill => bill.id));
        let student = await this.studentRepository.getStudentAsync(studentId);
        student.dueAmount = student.dueAmount - payment.amountReceived;
        let paymentDetails = [];
        let amountReceived = +payment.amountReceived;
        let billsToUpdate = [];
        partialPayments.forEach(pp => {
            amountReceived += (+pp.total);
        });

        pendingBills.forEach(bill => {
            if (amountReceived > 0) {
                paymentDetails.push({ billId: bill.id });
                if (amountReceived >= bill.totalAmount) {
                    bill.status = "paid";
                    billsToUpdate.push(bill);
                    amountReceived -= bill.totalAmount;
                } else if (bill.totalAmount > amountReceived) {
                    bill.status = "partial";
                    billsToUpdate.push(bill);
                    amountReceived = 0;
                }
            }
        });

        const paymentId = await this.paymentRepository.savePaymentAsync(payment);
        await this.paymentRepository.savePaymentDetailsAsync(paymentId, paymentDetails);
        await this.updateBillsAsync(billsToUpdate);
        await this.studentRepository.updateStudentAsync(student.id, student);

        return true;
    }

    async updateBillsAsync(bills) {
        await this.billingTable.updateBulkAsync(bills);
    }

    todayDate() {
        const now = new Date();

        // Format as "YYYY-MM-DD HH:mm:ss"
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day} 00:00:00`;
    }
}

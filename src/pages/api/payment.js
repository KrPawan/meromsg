import { withAuthMiddleware } from "@/lib/auth-middleware";
import { PaymentRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const paymentRepository = new PaymentRepository(token);
    const { billId, studentId } = req.query;

    switch (req.method) {
        case 'GET':
            if (studentId) {
                return await paymentRepository.getStudentPaymentsAsync(studentId);
            }

            return await paymentRepository.getPaymentReceiptsAsync(billId);
        case 'POST':
            return await paymentRepository.savePaymentAsync(billId, req.body);
    }
}

export default withAuthMiddleware(handler);

import { withAuthMiddleware } from "@/lib/auth-middleware";
import { BillingRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const billingRepository = new BillingRepository(token)
    const { studentId } = req.query;

    switch (req.method) {
        case 'GET':
            return billingRepository.getBillingDetails(studentId);
        case 'POST':
            return billingRepository.payStudentBill(studentId, req.body);
    }
}

export default withAuthMiddleware(handler);

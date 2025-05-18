import { withAuthMiddleware } from "@/lib/auth-middleware";
import { PaymentRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const paymentRepository = new PaymentRepository(token);
    const { billId } = req.query;

    switch (req.method) {
        case 'GET':
            return await paymentRepository.getPaymentReceiptsAsync(billId);
        case 'POST':
            return await paymentRepository.savePaymentAsync(billId, req.body);
    }
}

export default withAuthMiddleware(handler);

import { withAuthMiddleware } from "@/lib/auth-middleware";
import { PaymentRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const paymentRepository = new PaymentRepository(token)

    switch (req.method) {
        case 'POST':
            return paymentRepository.saveFeePaymentAsync(req.body);

    }
}

export default withAuthMiddleware(handler);

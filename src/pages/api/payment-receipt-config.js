import { withAuthMiddleware } from "@/lib/auth-middleware";
import PaymentReceiptConfigRepository from "../../../server/repository/payment-receipt-config.repository";

const handler = async (req, res, token) => {
    const repo = new PaymentReceiptConfigRepository(token);
    switch (req.method) {
        case 'GET':
            return await repo.getConfigAsync();
        case 'POST':
            return await repo.saveOrUpdateConfigAsync(req.body, token);
    }
}

export default withAuthMiddleware(handler); 
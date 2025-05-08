import { withAuthMiddleware } from "@/lib/auth-middleware";
import { PaymentRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const paymentRepository = new PaymentRepository(token)
}

export default withAuthMiddleware(handler);

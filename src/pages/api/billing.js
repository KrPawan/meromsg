import { withAuthMiddleware } from "@/lib/auth-middleware";
import { BillingRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const billingRepository = new BillingRepository(token);
    const { studentId, action } = req.query;

    switch (req.method) {
        case 'GET':
            return billingRepository.getEstimatedBillAsync(studentId);
        case 'POST':
            if (action == 'generatebill')
                return billingRepository.generateBillAsync(studentId, req.body);
            if (action == 'generatecustombill')
                return billingRepository.generateCustomBillAsync(studentId, req.body);
    }
}

export default withAuthMiddleware(handler);

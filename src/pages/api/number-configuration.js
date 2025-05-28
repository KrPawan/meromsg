import { withAuthMiddleware } from "@/lib/auth-middleware";
import { NumberConfigurationRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    const numberConfigurationRepository = new NumberConfigurationRepository(token);
    const { classId, id, type } = req.query;

    switch (req.method) {
        case 'GET':
            if (type == 'rollnumber')
                return numberConfigurationRepository.getRollNumberConfigurationAsync(classId);
            else if (type == 'billnumber')
                return numberConfigurationRepository.getBillNumberConfigurationAsync();
            else if (type == 'receiptnumber')
                return numberConfigurationRepository.getReceiptNumberConfigurationAsync();
        case 'POST':
            if (type == 'rollnumber')
                return numberConfigurationRepository.saveRollNumberConfigurationAsync(req.body);
            else if (type == 'billnumber')
                return numberConfigurationRepository.saveBillNumberConfigurationAsync(req.body);
            else if (type == 'receiptnumber')
                return numberConfigurationRepository.saveReceiptNumberConfigurationAsync(req.body);
        case 'PUT':
            if (type == 'rollnumber')
                return numberConfigurationRepository.updateRollNumberConfigurationAsync(id, req.body);
            else if (type == 'billnumber')
                return numberConfigurationRepository.updateBillNumberConfigurationAsync(id, req.body);
            else if (type == 'receiptnumber')
                return numberConfigurationRepository.updateReceiptNumberConfigurationAsync(id, req.body);
    }
}

export default withAuthMiddleware(handler);

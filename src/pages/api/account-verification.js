import { AccountVerificationActionType } from "../../../server/models/constants.model";
import { AccountManagementRepository, AccountVerificationRepository } from "../../../server/repository";

export default async function handler(req, res) {
    const { registrationKey, action } = req.query;
    const accountVerificationRepository = new AccountVerificationRepository();
    const accountManagmentRepository = new AccountManagementRepository();

    let result = null;

    try {
        switch (req.method) {
            case 'GET':
                if (action == 'invitation')
                    result = await accountVerificationRepository.doesAccountVerificationRequestExist(registrationKey, AccountVerificationActionType.INVITATION);
                if (action == 'reset_password')
                    result = await accountVerificationRepository.doesAccountVerificationRequestExist(registrationKey, AccountVerificationActionType.RESETPASSWORD);
                break;
            case 'POST':
                if (action == 'invitation')
                    result = await accountManagmentRepository.createUserAccountAsync(req.body);
                if (action == 'reset_password')
                    result = await accountManagmentRepository.resetPasswordAsync(req.body);
                break;
            case 'PUT':
                if (action == 'reset_password')
                    result = await accountManagmentRepository.sendResetPasswordLinkAsync(req.body);
                break;
        }

        return res.status(200).json(result ?? "");
    } catch (err) {
        console.log(err)
        return res.status(500).json({ error: err.message });
    }
}

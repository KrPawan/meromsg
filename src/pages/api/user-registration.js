import { AccountRepository, UserRegistrationRepository } from "../../../server/repository";

export default async function handler(req, res) {
    const { registrationKey } = req.query;
    const userRegistrationRepository = new UserRegistrationRepository();
    const accountRepository = new AccountRepository();

    let result = null;

    try {
        switch (req.method) {
            case 'GET':
                result = await userRegistrationRepository.doesUserRegistrationExist(registrationKey);
                break;
            case 'POST':
                result = await accountRepository.createUserAccountAsync(req.body);
                break;
        }

        return res.status(200).json(result ?? "");
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

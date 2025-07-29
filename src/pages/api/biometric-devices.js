import { withAuthMiddleware } from "@/lib/auth-middleware";
import BiometricAttendanceService from "../../../server/services/biometric-attendance.service";

const handler = async (req, res, token) => {
    const biometricAttendanceService = new BiometricAttendanceService(token);

    switch (req.method) {
        case 'GET': {
            try {
                const devices = await biometricAttendanceService.getAllDevicesAsync();
                return res.status(200).json(devices);
            } catch (error) {
                console.error('Error getting biometric devices:', error);
                return res.status(500).json({ 
                    error: 'Failed to retrieve biometric devices',
                    details: error.message 
                });
            }
        }

        case 'POST': {
            try {
                const device = await biometricAttendanceService.createDeviceAsync(req.body);
                return res.status(201).json(device);
            } catch (error) {
                console.error('Error creating biometric device:', error);
                return res.status(500).json({ 
                    error: 'Failed to create biometric device',
                    details: error.message 
                });
            }
        }

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
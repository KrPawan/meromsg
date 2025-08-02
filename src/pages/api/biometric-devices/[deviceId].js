import { withAuthMiddleware } from "@/lib/auth-middleware";
import BiometricAttendanceService from "../../../../server/services/biometric-attendance.service";

const handler = async (req, res, token) => {
    const biometricAttendanceService = new BiometricAttendanceService(token);
    const { deviceId } = req.query; // This will be the path parameter

    switch (req.method) {
        case 'GET': {
            try {
                const device = await biometricAttendanceService.getDeviceByIdAsync(deviceId);
                if (!device) {
                    return res.status(404).json({ error: 'Device not found' });
                }
                return res.status(200).json(device);
            } catch (error) {
                console.error('Error getting biometric device:', error);
                return res.status(500).json({ 
                    error: 'Failed to retrieve biometric device',
                    details: error.message 
                });
            }
        }

        case 'PUT': {
            try {
                const device = await biometricAttendanceService.updateDeviceAsync(deviceId, req.body);
                return res.status(200).json(device);
            } catch (error) {
                console.error('Error updating biometric device:', error);
                return res.status(500).json({ 
                    error: 'Failed to update biometric device',
                    details: error.message 
                });
            }
        }

        case 'DELETE': {
            try {
                await biometricAttendanceService.deleteDeviceAsync(deviceId);
                return res.status(200).json({ message: 'Device deleted successfully' });
            } catch (error) {
                console.error('Error deleting biometric device:', error);
                return res.status(500).json({ 
                    error: 'Failed to delete biometric device',
                    details: error.message 
                });
            }
        }

        default:
            return res.status(405).json({ error: 'Method not allowed' });
    }
};

export default withAuthMiddleware(handler); 
import BiometricAttendanceService from "../../../server/services/biometric-attendance.service";

const handler = async (req, res) => {
    // Only allow POST method
    if (req.method !== 'POST') {
        return res.status(405).json({ error: "Method not allowed" });
    }

    try {
        const { deviceId, apiKey, tenantId } = req.body;
        
        if (!deviceId || !apiKey) {
            return res.status(400).json({ 
                error: 'Missing required parameters: deviceId and apiKey' 
            });
        }

        // Verify device exists and is active first
        // Use a special method that bypasses tenant filtering for device authentication
        const tempService = new BiometricAttendanceService({
            id: 0,
            userId: 0,
            tenantId: tenantId || 'temp',
            orgId: 0,
            userType: 'DEVICE',
            deviceId: deviceId
        });
        
        const device = await tempService.repository.getDeviceByIdForAuthAsync(deviceId);
        if (!device || !device.isActive) {
            return res.status(401).json({ 
                error: 'Device not found or inactive' 
            });
        }

        // Create a token with the correct tenant ID from the device or request
        const deviceToken = {
            id: 0,
            userId: 0,
            tenantId: device.tenantId || tenantId || 'default', // Use device tenant ID, then request tenant ID, then default
            orgId: 0,
            userType: 'DEVICE',
            deviceId: deviceId
        };

        const biometricAttendanceService = new BiometricAttendanceService(deviceToken);

        // For now, we'll use a simple API key validation
        // In production, implement proper API key validation
        const expectedApiKey = process.env.DEVICE_API_KEY || 'device-secret-key-2024';
        if (apiKey !== expectedApiKey) {
            return res.status(401).json({ 
                error: 'Invalid API key' 
            });
        }

        // Return a device token that can be used for subsequent requests
        const deviceAuthToken = Buffer.from(JSON.stringify({
            deviceId: deviceId,
            tenantId: device.tenantId || tenantId || 'default',
            timestamp: new Date().toISOString(),
            type: 'device'
        })).toString('base64');

        return res.status(200).json({
            success: true,
            message: 'Device authenticated successfully',
            token: deviceAuthToken,
            expiresIn: 3600 // 1 hour
        });

    } catch (error) {
        console.error('Error in device authentication:', error);
        return res.status(500).json({ 
            error: 'Failed to authenticate device',
            details: error.message 
        });
    }
};

export default handler; 
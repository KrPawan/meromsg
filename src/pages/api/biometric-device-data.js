import BiometricAttendanceService from "../../../server/services/biometric-attendance.service";

const handler = async (req, res) => {
    // Only allow POST method
    if (req.method !== 'POST') {
        return res.status(405).json({ error: "Method not allowed" });
    }

    try {
        const { deviceId, data, deviceToken, tenantId } = req.body;
        
        if (!deviceId || !data || !Array.isArray(data)) {
            return res.status(400).json({ 
                error: 'Invalid request format. Expected deviceId, data array, and deviceToken.' 
            });
        }

        // Validate device token
        if (!deviceToken) {
            return res.status(401).json({ 
                error: 'Device token required' 
            });
        }

        // Decode and validate device token
        let tokenData;
        try {
            const decodedToken = Buffer.from(deviceToken, 'base64').toString();
            tokenData = JSON.parse(decodedToken);
            
            // Check if token is expired (1 hour)
            const tokenTime = new Date(tokenData.timestamp);
            const now = new Date();
            if (now - tokenTime > 3600000) { // 1 hour in milliseconds
                return res.status(401).json({ 
                    error: 'Device token expired' 
                });
            }

            // Verify device ID matches
            if (tokenData.deviceId !== deviceId) {
                return res.status(401).json({ 
                    error: 'Device token mismatch' 
                });
            }

        } catch (error) {
            return res.status(401).json({ 
                error: 'Invalid device token' 
            });
        }

        // Create a token for device operations with the correct tenant ID
        const deviceAuthToken = {
            id: 0,
            userId: 0,
            tenantId: tenantId || tokenData.tenantId, // Use tenant ID from request or token
            orgId: 0,
            userType: 'DEVICE',
            deviceId: deviceId
        };

        const biometricAttendanceService = new BiometricAttendanceService(deviceAuthToken);
        
        // Verify device exists and is active
        // Use a special method that bypasses tenant filtering for device authentication
        const device = await biometricAttendanceService.repository.getDeviceByIdForAuthAsync(deviceId);
        if (!device || !device.isActive) {
            return res.status(401).json({ 
                error: 'Device not found or inactive' 
            });
        }

        // Process the biometric data
        const result = await biometricAttendanceService.processBiometricDataAsync({
            deviceId,
            data
        });

        return res.status(200).json(result);

    } catch (error) {
        console.error('Error processing biometric device data:', error);
        return res.status(500).json({ 
            error: 'Failed to process biometric attendance data',
            details: error.message 
        });
    }
};

export default handler; 
import { withAuthMiddleware } from "@/lib/auth-middleware";
import { CalendarConfigRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    console.log('Test calendar config API called');
    
    try {
        // Test 1: Create repository
        console.log('Creating repository...');
        const calendarConfigRepository = new CalendarConfigRepository(token);
        console.log('Repository created successfully');
        
        // Test 2: Try to get config
        console.log('Trying to get config...');
        const config = await calendarConfigRepository.getConfigAsync();
        console.log('Config result:', config);
        
        // Test 3: Try to save a test config
        console.log('Trying to save test config...');
        const testConfig = {
            calendarType: 'BOTH',
            isActive: true
        };
        
        const savedConfig = await calendarConfigRepository.saveOrUpdateConfigAsync(testConfig, token);
        console.log('Saved config result:', savedConfig);
        
        return res.status(200).json({
            success: true,
            message: 'All tests passed',
            config: config,
            savedConfig: savedConfig
        });
        
    } catch (error) {
        console.error('Test failed:', error);
        console.error('Error stack:', error.stack);
        return res.status(500).json({ 
            success: false, 
            error: 'Test failed', 
            details: error.message,
            stack: error.stack
        });
    }
}

export default withAuthMiddleware(handler); 
import { withAuthMiddleware } from "@/lib/auth-middleware";
import { CalendarConfigRepository } from "../../../server/repository";

const handler = async (req, res, token) => {
    console.log('Calendar config API called:', req.method, req.url);
    console.log('Token:', token);
    
    try {
        const calendarConfigRepository = new CalendarConfigRepository(token);
        console.log('Repository created successfully');
        
        const { id } = req.query;
        console.log('Query params:', { id });

        switch (req.method) {
            case 'GET':
                console.log('Handling GET request');
                if (id) {
                    const config = await calendarConfigRepository.getConfigAsync();
                    console.log('Config with ID:', config);
                    return res.status(200).json(config);
                } else {
                    const config = await calendarConfigRepository.getConfigAsync();
                    console.log('Default config:', config);
                    return res.status(200).json(config);
                }
            case 'POST':
                console.log('Handling POST request');
                const savedConfig = await calendarConfigRepository.saveOrUpdateConfigAsync(req.body, token);
                console.log('Saved config:', savedConfig);
                return res.status(201).json(savedConfig);
            case 'PUT':
                console.log('Handling PUT request');
                const updatedConfig = await calendarConfigRepository.saveOrUpdateConfigAsync(req.body, token);
                console.log('Updated config:', updatedConfig);
                return res.status(200).json(updatedConfig);
            case 'DELETE':
                console.log('Handling DELETE request');
                await calendarConfigRepository.deleteConfigAsync(id);
                return res.status(204).end();
            default:
                res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
                return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
        }
    } catch (error) {
        console.error('Calendar config API error:', error);
        console.error('Error stack:', error.stack);
        return res.status(500).json({ error: 'Internal server error', details: error.message });
    }
}

export default withAuthMiddleware(handler); 
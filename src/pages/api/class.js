import { ClassRepository } from "../../../server/repository";


export default async function handler(req, res) {

  let result = null;
  let statusCode = 200;

  try {
    switch (req.method) {
      case 'GET':
        result = await ClassRepository.getAllClassesAsync();
        break;
      case 'POST':
        result = await ClassRepository.saveClassAsync(req.body);
        break;
      case 'PUT':
        result = await ClassRepository.updateClassAsync(req.body);
        break;
      case 'DELETE':
        const { id } = req.query;
        result = await ClassRepository.deleteClassAsync(id);
        break;
      default:
        statusCode = 405;
        break;
    }

    res.status(statusCode).json(statusCode == 405 ? { 'error': 'Method not allowed' } : result);
  } catch (error) {
    console.log(error)
    res.status(500).json(error);
  }
}
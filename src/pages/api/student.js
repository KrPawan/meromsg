import { StudentRepository } from "../../../server/repository";


export default async function handler(req, res) {

  let result = null;
  let statusCode = 200;

  try {
    switch (req.method) {
      case 'GET':
        result = await StudentRepository.getAllStudentAsync();
        break;
      case 'POST':
        result = await StudentRepository.addStudentAsync(req.body);
        break;
      case 'PUT':
        result = await StudentRepository.updateStudentAsync(req.body);
        break;
      case 'DELETE':
        result = await StudentRepository.deleteStudentAsync(req.body);
        break;
      default:
        statusCode = 405;
        break;
    }

    console.log(req.method, result);
    res.status(statusCode).json(statusCode == 405 ? { 'error': 'Method not allowed' } : result);
  } catch (error) {
    console.log(error)
    res.status(500).json(error);
  }
}
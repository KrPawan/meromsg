import { getServerSession } from "next-auth";
import { StudentRepository } from "../../../server/repository";
import { authOptions } from "@/lib/auth-options";


export default async function handler(req, res) {

  const session = await getServerSession(req, res, authOptions);
  if (!session || !session.user) res.status(401).json("Unauthorized");

  let result = null;
  let statusCode = 200;
  let { id } = req.query;

  const studentRepository = new StudentRepository(session.user);
  try {
    switch (req.method) {
      case 'GET':
        if (id) {
          result = await studentRepository.getStudentAsync(id);
        } else {
          result = await studentRepository.getAllStudentAsync(req.query);
        }
        break;
      case 'POST':
        result = await studentRepository.saveStudentAsync(req.body);
        break;
      case 'PUT':
        if (id)
          result = await studentRepository.updateStudentAsync(id, req.body);
        else { statusCode = 400; result = { "error": "Bad Request" }; }
        break;
      case 'DELETE':
        if (id)
          result = await studentRepository.deleteStudentAsync(id);
        else { statusCode = 400; result = { "error": "Bad Request" }; }
        break;
      default:
        statusCode = 405;
        result = { 'error': 'Method not allowed' };
        break;
    }

    res.status(statusCode).json(result);
  } catch (error) {
    res.status(500).json(error);
  }
}
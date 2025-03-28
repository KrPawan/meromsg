import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { ClassRepository } from "../../../server/repository";

export default async function handler(req, res) {

  const session = await getServerSession(req, res, authOptions);
  if (!session || !session.user) res.status(401).json("Unaithorized");

  let result = null;
  let statusCode = 200;
  const classRepository = new ClassRepository(session.user)

  try {
    switch (req.method) {
      case 'GET':
        result = await classRepository.getAllClassesAsync();
        break;
      case 'POST':
        result = await classRepository.saveClassAsync(req.body);
        break;
      case 'PUT':
        result = await classRepository.updateClassAsync(req.body);
        break;
      case 'DELETE':
        const { id } = req.query;
        result = await classRepository.deleteClassAsync(id);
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
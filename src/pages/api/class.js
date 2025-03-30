import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { ClassRepository } from "../../../server/repository";

export default async function handler(req, res) {

  const session = await getServerSession(req, res, authOptions);
  if (!session || !session.user) res.status(401).json("Unauthorized");

  let result = null;
  let statusCode = 200;
  const classRepository = new ClassRepository(session.user)
  const { id } = req.query;

  try {
    switch (req.method) {
      case 'GET':
        result = await classRepository.getAllClassesAsync();
        break;
      case 'POST':
        result = await classRepository.saveClassAsync(req.body);
        break;
      case 'PUT':
        result = await classRepository.updateClassAsync(id, req.body);
        break;
      case 'DELETE':
        result = await classRepository.deleteClassAsync(id);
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
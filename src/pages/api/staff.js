import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { StaffRepository } from "../../../server/repository";

export default async function handler(req, res) {

  const session = await getServerSession(req, res, authOptions);
  if (!session || !session.user) res.status(401).json("Unauthorized");

  let result = null;
  let statusCode = 200;
  const staffRepository = new StaffRepository(session.user)
  const { id } = req.query;

  try {
    switch (req.method) {
      case 'GET':
        if (id)
          result = await staffRepository.getStaffAsync(id);
        else
          result = await staffRepository.getAllStaffsAsync();
        break;
      case 'POST':
        result = await staffRepository.saveStaffAsync(req.body);
        break;
      case 'PUT':
        result = await staffRepository.updateStaffAsync(id, req.body);
        break;
      case 'DELETE':
        result = await staffRepository.deleteStaffAsync(id);
        break;
      default:
        statusCode = 405;
        result = { 'error': 'Method not allowed' }
        break;
    }

    res.status(statusCode).json(result);
  } catch (error) {
    res.status(500).json(error);
  }
}
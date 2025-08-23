import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth-options';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const form = formidable({
      uploadDir: path.join(process.cwd(), 'public', 'uploads'),
      keepExtensions: true,
      maxFileSize: 16 * 1024 * 1024, // 16MB
      filter: function ({ name, originalName, mimetype }) {
        // Allow only specific file types
        const allowedTypes = [
          'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
          'video/mp4', 'video/avi', 'video/mov', 'video/wmv',
          'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a',
          'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];
        
        return allowedTypes.includes(mimetype);
      }
    });

    // Convert formidable to promise-based
    const parseForm = () => {
      return new Promise((resolve, reject) => {
        form.parse(req, (err, fields, files) => {
          if (err) {
            reject(err);
          } else {
            resolve({ fields, files });
          }
        });
      });
    };

    const { fields, files } = await parseForm();

    if (!files.file || files.file.length === 0) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = files.file[0];
    
    // Generate unique filename
    const timestamp = Date.now();
    const originalName = file.originalFilename;
    const extension = path.extname(originalName);
    const newFilename = `${timestamp}_${originalName}`;
    const newPath = path.join(uploadDir, newFilename);

    try {
      // Move file to final location
      fs.renameSync(file.filepath, newPath);
      
      // Return the public URL
      const publicUrl = `/uploads/${newFilename}`;
      
      return res.status(200).json({
        success: true,
        url: publicUrl,
        filename: newFilename,
        originalName: originalName,
        size: file.size,
        mimetype: file.mimetype
      });
    } catch (moveError) {
      console.error('Error moving file:', moveError);
      return res.status(500).json({ error: 'Failed to save file' });
    }
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({ error: 'Upload failed' });
  }
}

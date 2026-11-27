import { z } from 'zod';

const s = (max = 300) => z.string().trim().max(max).optional().default('');
export const jobSchema = z.object({
  title: z.string().trim().min(2).max(200), company: z.string().trim().min(1).max(200), logo: s(1000), category: s(80), location: s(), workMode: s(20),
  employmentType: s(30), experience: s(40), salary: s(80), skills: s(500), description: s(10000), responsibilities: s(10000), requirements: s(10000),
  applyUrl: s(1000), deadline: s(30), featured: z.boolean().default(false), status: z.enum(['Published', 'Draft', 'Closed']),
});
export const courseSchema = z.object({
  title: z.string().trim().min(2).max(200), slug: s(200), category: s(80), subcategory: s(80), thumbnail: s(1000), summary: s(1000), description: s(10000),
  level: s(20), duration: s(40), free: z.boolean().default(true), price: s(40), instructor: s(120), curriculum: s(20000), status: z.enum(['Published', 'Draft']),
});
export const internshipSchema = z.object({
  title: z.string().trim().min(2).max(200), company: z.string().trim().min(1).max(200), logo: s(1000), category: s(80), workMode: s(20), location: s(),
  duration: s(40), stipend: s(80), skills: s(500), perks: s(500), eligibility: s(5000), description: s(10000), deadline: s(30),
  status: z.enum(['Open', 'Closing Soon', 'Closed', 'Draft']),
});
export const resourceSchema = z.object({
  title: z.string().trim().min(2).max(200), type: s(40), category: s(80), thumbnail: s(1000), fileUrl: s(1000), fileSize: s(30),
  description: s(2000), takeaways: s(5000), visibility: z.enum(['Public', 'Logged-in Users Only']), status: z.enum(['Published', 'Draft']),
});


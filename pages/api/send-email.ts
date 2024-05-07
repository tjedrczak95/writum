import type { NextApiRequest, NextApiResponse } from 'next';
import { render } from '@react-email/render';
import WelcomeTemplate from '../../templates/emails/WelcomeTemplate';
import { sendEmail } from '../../lib/email';
import { Email } from '@/components/layout/contactForm';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { email, message, subject }: Email = req.body;
  try {
    await sendEmail({
      to: email,
      subject: subject,
      html: render(WelcomeTemplate())
    });

    return res.status(200).json({ message: 'Email sent successfully' });
  } catch (err) {
    return res.status(500).json({ error: err });
  }
}

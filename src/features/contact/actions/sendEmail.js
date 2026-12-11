'use server';

import { Resend } from 'resend';
import { ServiceProjectRequestSchema } from '@/lib/schemas/service-project-request.schema';

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

export async function sendServiceProjectRequest(request) {
  const parsedRequest = ServiceProjectRequestSchema.safeParse(request);
  if (!parsedRequest.success) {
    return { error: 'يرجى استكمال الحقول المطلوبة قبل الإرسال.' };
  }

  const { name, email, phone, service, scope, audience, budget, timeline, notes } = parsedRequest.data;

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.error('Resend Error: RESEND_API_KEY is not configured.');
    return { error: 'خدمة إرسال الطلبات غير مفعلة حالياً. حاول مرة أخرى لاحقاً.' };
  }

  try {
    const { error } = await new Resend(resendApiKey).emails.send({
      from: 'Outwin Digital <no-reply@outwinads.com>',
      to: process.env.EMAIL_INFO || 'info@outwinads.com',
      ...(email ? { replyTo: email } : {}),
      subject: `[طلب مشروع] ${service} - ${name}`,
      html: `
        <div style="max-width:600px;margin:auto;padding:28px;border:1px solid #c5ddde;background:#ffffff;font-family:Arial,sans-serif">
          <h2 style="margin:0 0 20px;color:#052633">طلب مشروع جديد</h2>
          <p><strong>الخدمة:</strong> ${escapeHtml(service)}</p>
          <p><strong>الاسم:</strong> ${escapeHtml(name)}</p>
          <p><strong>البريد الإلكتروني:</strong> ${escapeHtml(email)}</p>
          <p><strong>الهاتف:</strong> ${escapeHtml(phone)}</p>
          <hr style="border:0;border-top:1px solid #c5ddde;margin:20px 0" />
          <p><strong>نطاق المشروع:</strong><br />${escapeHtml(scope)}</p>
          <p><strong>الجمهور المستهدف:</strong><br />${escapeHtml(audience)}</p>
          <p><strong>الميزانية:</strong> ${escapeHtml(budget)}</p>
          <p><strong>الجدول الزمني:</strong> ${escapeHtml(timeline)}</p>
          <p><strong>ملاحظات إضافية:</strong><br />${escapeHtml(notes || 'لا يوجد')}</p>
        </div>
      `,
    });

    if (error) {
      console.error('Resend Error:', error);
      return { error: 'حدث خطأ أثناء الإرسال. حاول مرة أخرى لاحقاً.' };
    }

    return { success: 'تم إرسال طلبك بنجاح. سيتواصل معك فريق Outwin قريباً.' };
  } catch (error) {
    console.error('Resend Error:', error);
    return { error: 'حدث خطأ أثناء الإرسال. حاول مرة أخرى لاحقاً.' };
  }
}

export async function sendContactEmail(formData) {
  const name = formData.name?.trim();
  const email = formData.email?.trim();
  const phone = formData.phone?.trim();
  const service = formData.service?.trim();
  const budget = formData.budget?.trim();
  const message = formData.message?.trim();

  if (!name || !phone || !service || !budget || !message) {
    return { error: 'الاسم والهاتف والخدمة والميزانية والرسالة حقول مطلوبة.' };
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.error("Resend Error: RESEND_API_KEY is not configured.");
    return { error: 'خدمة إرسال الرسائل غير مفعلة حالياً. حاول مرة أخرى لاحقاً.' };
  }

  const resend = new Resend(resendApiKey);

  // تحديد الإيميلات المستلمة
  const infoEmail = process.env.EMAIL_INFO || 'info@outwinads.com';
  const partnerEmail = process.env.EMAIL_PARTNER || 'partnership@outwinads.com';
  const careersEmail = process.env.EMAIL_CAREERS || 'careers@outwinads.com';

  let recipientEmail = infoEmail;
  if (service === 'Careers' || service === 'Job Inquiry') {
    recipientEmail = careersEmail;
  } else if (service === 'Partnership' || service === 'Business Inquiry') {
    recipientEmail = partnerEmail;
  }

  try {
    await resend.emails.send({
      from: 'Outwin Digital <no-reply@outwinads.com>',
      to: recipientEmail,
      subject: `[${service || "General"}] رسالة جديدة من ${name}`,
      ...(email ? { replyTo: email } : {}),
      html: `
        <div style="max-width: 600px; margin: auto; border: 1px solid #eee; padding: 30px; border-radius: 15px; background-color: #ffffff;">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #45B7BA; margin: 0; text-transform: uppercase; letter-spacing: 2px;">Outwin Digital</h2>
          </div>
          <div style="border-top: 4px solid #45B7BA; padding-top: 20px;">
            <p style="font-size: 16px; color: #333;"><strong>القسم/الخدمة:</strong> <span style="color: #45B7BA;">${service || "عام"}</span></p>
            <p><strong>الاسم:</strong> ${name}</p>
            <p><strong>الإيميل:</strong> ${email}</p>
            <p><strong>رقم الهاتف:</strong> ${phone || "غير متوفر"}</p>
            <p><strong>الميزانية المتوقعة:</strong> ${budget || "غير محددة"}</p>
            <div style="background: #f4f7f6; padding: 20px; border-radius: 10px; margin-top: 20px; border-left: 4px solid #45B7BA;">
              <p style="margin: 0; font-weight: bold; color: #333; margin-bottom: 10px;">الرسالة:</p>
              <p style="margin: 0; color: #555; line-height: 1.6; white-space: pre-wrap;">${message}</p>
            </div>
          </div>
          <p style="font-size: 11px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
            وصلتك هذه الرسالة من الموقع الرسمي outwinads.com
          </p>
        </div>
      `,
    });

    return { success: 'تم إرسال الرسالة بنجاح! سنتواصل معك قريباً.' };
  } catch (error) {
    console.error("Resend Error:", error);
    return { error: 'حدث خطأ أثناء الإرسال. حاول مرة أخرى لاحقاً.' };
  }
}

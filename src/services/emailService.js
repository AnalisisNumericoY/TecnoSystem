const nodemailer = require('nodemailer');
require('dotenv').config();

// Configurar transporter de Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false, // true para 465, false para otros puertos
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Verificar configuración del transporter
transporter.verify((error, success) => {
  if (error) {
    console.log('⚠️ Error configurando el servicio de email:', error.message);
    console.log('📧 El envío de emails no funcionará hasta que configures las credenciales en .env');
  } else {
    console.log('✅ Servicio de email listo para enviar correos');
  }
});

/**
 * Enviar email de verificación de cuenta
 */
const sendVerificationEmail = async (email, token, companyName) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  
  const mailOptions = {
    from: `"SuperMarket ERP" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: 'Verifica tu cuenta - SuperMarket ERP',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
            .button { display: inline-block; background: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { background: #f3f4f6; padding: 20px; text-align: center; font-size: 12px; border-radius: 0 0 8px 8px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🛒 SuperMarket ERP</h1>
            </div>
            <div class="content">
              <h2>¡Bienvenido ${companyName}!</h2>
              <p>Gracias por registrarte en SuperMarket ERP. Para completar tu registro y acceder a la plataforma, por favor verifica tu correo electrónico.</p>
              
              <p style="text-align: center;">
                <a href="${verificationUrl}" class="button">Verificar Correo Electrónico</a>
              </p>
              
              <p>O copia y pega este enlace en tu navegador:</p>
              <p style="word-break: break-all; color: #2563eb;">${verificationUrl}</p>
              
              <p><strong>Este enlace expirará en 24 horas.</strong></p>
              
              <p>Si no solicitaste este registro, puedes ignorar este correo.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} SuperMarket ERP. Todos los derechos reservados.</p>
              <p>Este es un mensaje automático, por favor no respondas.</p>
            </div>
          </div>
        </body>
      </html>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de verificación enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error enviando email de verificación:', error.message);
    
    // En desarrollo, mostrar el link aunque no se pueda enviar el email
    if (process.env.NODE_ENV === 'development') {
      console.log('\n🔗 LINK DE VERIFICACIÓN (copiar y pegar en el navegador):');
      console.log(verificationUrl);
      console.log('');
    }
    
    return { 
      success: false, 
      error: error.message,
      verificationUrl // Retornar el URL para desarrollo
    };
  }
};

module.exports = {
  sendVerificationEmail,
  transporter
};

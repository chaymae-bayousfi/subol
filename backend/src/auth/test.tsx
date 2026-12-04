async forgotPassword(data: ForgotPasswordDto) {
  const genericMessage =
    'If an account exists with this email, you will receive a password reset link.';

  // 1. Search for the user
  const user = await this.prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  // 2. Don't reveal whether the email exists
  if (!user) {
    return {
      message: genericMessage,
    };
  }

  // 3. Generate a secure random token
  const resetToken = randomBytes(32).toString('hex');

  // 4. Hash the token before storing it
  const tokenHash = createHash('sha256')
    .update(resetToken)
    .digest('hex');

  // 5. Set expiration to 15 minutes
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  // 6. Save or replace the user's reset token
  await this.prisma.passwordResetToken.upsert({
    where: {
      userId: user.id,
    },
    update: {
      tokenHash,
      expiresAt,
    },
    create: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return {
    message: genericMessage,
  };
}
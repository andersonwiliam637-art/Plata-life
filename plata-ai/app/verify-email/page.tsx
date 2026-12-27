import VerifyEmailForm from './verify-form';

type Props = {
  searchParams: Promise<{ email?: string }>;
};

export default async function VerifyEmailPage({ searchParams }: Props) {
  const params = await searchParams;
  return <VerifyEmailForm initialEmail={params.email ?? ''}/>;
}
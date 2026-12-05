import Link from 'next/link'
import SignupForm from './signup-form'

export default function SignupPage() {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Create your RestaurantOS account</h1>
      <SignupForm />
      <p className="mt-4 text-sm">
        Already have an account?{' '}
        <Link href="/login" className="underline">
          Log in
        </Link>
      </p>
    </main>
  )
}
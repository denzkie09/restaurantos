import Link from 'next/link'
import LoginForm from './login-form'

export default function LoginPage() {
  return (
    <main className="p-8">
      <h1 className="mb-4 text-2xl font-bold">Log in to RestaurantOS</h1>
      <LoginForm />
      <p className="mt-4 text-sm">
        New to RestaurantOS?{' '}
        <Link href="/signup" className="underline">
          Create an account
        </Link>
      </p>
    </main>
  )
}
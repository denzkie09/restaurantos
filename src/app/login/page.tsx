import LoginForm from './login-form'

export default function LoginPage(){
    return(
        <main className="p-8">
            <h1 className='mb-4 text-2x1 font-bold'>Log in to Restaurant</h1>
            <LoginForm/>
        </main>
    )
}
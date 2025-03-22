
import { Button, Checkbox, Label, TextInput } from "flowbite-react";
import { useState } from "react";
import StudentService from "../../services/student.service"
import { useRouter } from 'next/router'

export default function SignInComponent() {

  const router = useRouter(); // For programmatic navigation

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLoginAsync = async (e) => {
    e.preventDefault(); // Prevent default form submission
    try {
      await StudentService.saveStudentAsync({ 'name': email });
      console.log('Added');
      router.push('/dashboard');

    } catch (error) {
      console.log(error);
    }
  }

  return (
    <form className="flex max-w-md flex-col gap-4" onSubmit={handleLoginAsync}>
      <div>
        <div className="mb-2 block">
          <Label htmlFor="email1" value="Your email" />
        </div>
        <TextInput id="email1" type="email" placeholder="name@flowbite.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <div className="mb-2 block">
          <Label htmlFor="password1" value="Your password" />
        </div>
        <TextInput id="password1" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="remember" />
        <Label htmlFor="remember">Remember me</Label>
      </div>
      <Button type="submit">Submit</Button>
    </form>
  );
}

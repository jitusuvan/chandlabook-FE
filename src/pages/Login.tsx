import { useContext, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../contexts/AuthContext';
import { validateForm } from '../utils/validation';
import type { ValidationErrors } from '../utils/validation';
import toast from 'react-hot-toast';
import AuthLayout from '../layouts/AuthLayout';
export default function Login(){
 const {loginUser,loading}=useContext(AuthContext);
 const [showPassword,setShowPassword]=useState(false);
 const [errors,setErrors]=useState<ValidationErrors>({});
 const handleSubmit=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();setErrors({});const errors=validateForm(new FormData(e.currentTarget),{username:{required:true,maxLength:50,custom:(v:string)=>/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v)||/^[0-9]{10,15}$/.test(v)?null:'Enter valid email or phone number'},password:{required:true,minLength:8,maxLength:30,custom:(v:string)=>!/[A-Z]/.test(v)?'Must contain at least 1 uppercase letter':!/[a-z]/.test(v)?'Must contain at least 1 lowercase letter':!/\d/.test(v)?'Must contain at least 1 number':!/[@$!%*?&#]/.test(v)?'Must contain at least 1 special character (@$!%*?&#)':null}});if(Object.keys(errors).length){setErrors(errors);toast.error('Please fix the errors below');return;}loginUser(e);};
 return <AuthLayout title="Welcome back!" subtitle="Sign in to manage your contributions."><form onSubmit={handleSubmit}><div className="mb-3"><label htmlFor="username" className="form-label">Email / Phone</label><input id="username" name="username" autoComplete="username" maxLength={50} required placeholder="Enter your email or phone" className={`form-control ${errors.username?'is-invalid':''}`}/>{errors.username&&<div className="invalid-feedback">{errors.username}</div>}</div><div className="mb-3"><label htmlFor="password" className="form-label">Password</label><div className="position-relative"><input id="password" name="password" autoComplete="current-password" type={showPassword?'text':'password'} maxLength={30} required placeholder="Enter your password" className={`form-control pe-5 ${errors.password?'is-invalid':''}`}/><button type="button" aria-label="Toggle password visibility" className="btn position-absolute top-50 end-0 translate-middle-y me-2 border-0" onClick={()=>setShowPassword(!showPassword)}><i className={`bi ${showPassword?'bi-eye-slash':'bi-eye'}`}/></button></div>{errors.password&&<div className="invalid-feedback d-block">{errors.password}</div>}</div><div className="text-end mb-3"><Link className="text-danger small" to="/forgot-password">Forgot Password?</Link></div><button disabled={loading} className="btn btn-danger w-100 mb-3" type="submit">{loading?'Logging in...':'Sign In'}</button></form><div className="text-center small text-muted">Don't have an account? <Link className="text-danger" to="/signup">Create account</Link></div></AuthLayout>;
}

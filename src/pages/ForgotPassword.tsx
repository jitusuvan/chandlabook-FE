import {useState,useEffect} from 'react';
import type {FormEvent} from 'react';
import {Link} from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import global from '../config/Global.json';
import AuthLayout from '../layouts/AuthLayout';
export default function ForgotPassword(){
 const [email,setEmail]=useState('');const [error,setError]=useState('');const [loading,setLoading]=useState(false);const [timer,setTimer]=useState(0);
 useEffect(()=>{if(timer<=0)return;const id=window.setTimeout(()=>setTimer(t=>t-1),1000);return()=>window.clearTimeout(id);},[timer]);
 const handleSubmit=async(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(loading||timer>0)return;setError('');const value=email.trim();if(!/^[\w.+-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/.test(value)){setError('Please enter a valid email.');return;}setLoading(true);try{const response=await axios.post(`${global.api.host}${global.api.userExist}`,{email:value});if(!response.data.exists){setError('This user account does not exist.');return;}await axios.post(`${global.api.host}${global.api.passwordReset}`,{email:value});toast.success('Password reset request sent successfully.');setTimer(30);}catch(err:unknown){const message=axios.isAxiosError(err)?err.response?.data?.detail||err.response?.data?.message||'Unable to send reset link. Please try again.':'Unable to send reset link. Please try again.';setError(message);toast.error(message);}finally{setLoading(false);}};
 return <AuthLayout title="Forgot password?" subtitle="Enter your email to receive a password reset link."><form onSubmit={handleSubmit}><div className="mb-3"><label htmlFor="email" className="form-label">Email Address</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={50} value={email} disabled={loading} onChange={e=>{setEmail(e.target.value);setError('');}} placeholder="you@example.com" className={`form-control ${error?'is-invalid':''}`}/>{error&&<div className="invalid-feedback">{error}</div>}</div><button type="submit" disabled={loading||timer>0||!email.trim()} className="btn btn-danger w-100 mb-3">{loading?'Sending...':timer>0?`Resend in ${timer}s`:'Send Reset Link'}</button></form><div className="text-center small"><Link to="/login" className="text-danger">← Back to Sign In</Link></div></AuthLayout>;
}

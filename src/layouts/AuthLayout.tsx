import type { ReactNode } from 'react';
import logo from '../assets/image/cb7.png';
import './AuthLayout.css';
export default function AuthLayout({title,subtitle,children}:{title:string;subtitle:string;children:ReactNode}) {
 return <main className="cb-auth"><aside className="cb-auth-brand"><header><img src={logo} alt=""/><div><strong>ChandlaBook</strong><small>Event & Gift Ledger</small></div></header><section><h1>Celebrate moments.<br/>Preserve memories.</h1><p>A smarter way to manage your traditional contributions and family events.</p>{['Digital Chandlo Book','Easy Event Management','Track Contributions & Expenses'].map((item,i)=><div className="cb-auth-feature" key={item}><i className={`bi ${['bi-book','bi-calendar-event','bi-wallet2'][i]}`}/>{item}</div>)}</section><small>Made for your family traditions.</small></aside><section className="cb-auth-main"><div className="cb-auth-form"><img className="cb-auth-logo" src={logo} alt="ChandlaBook"/><h2>{title}</h2><p className="cb-auth-subtitle">{subtitle}</p>{children}</div></section></main>;
}

# Project File Structure

Below is a list of all code files in the project with their paths and last modification times.
This helps understand the project layout and recent changes.

Format: [RELATIVE_PATH] (Last modified: TIMESTAMP)

login-social-npm/README.md (Last modified: 2025-08-16 18:15:28)
login-social-npm/package.json (Last modified: 2025-08-16 16:57:10)
login-social-npm/examples/basic-usage.ts (Last modified: 2025-08-16 18:18:09)
login-social-npm/src/GoogleOAuth.ts (Last modified: 2025-08-16 18:18:09)
login-social-npm/src/index.ts (Last modified: 2025-08-16 18:15:43)
login-social-npm/src/types.ts (Last modified: 2025-08-16 18:15:56)
login-social-npm/src/utils.ts (Last modified: 2025-08-16 18:18:09)


================================================================================


================================================================================
# File Contents

Below are the contents of all code files in the project.
Each file is preceded by its relative path and last modification time.

== FILE: README.md ==
Size: 1.44KB
Last modified: 2025-08-16 18:15:28
# @torio/secure-google-oauth A secure mobile Google OAuth helper for Expo/React Native applications that implements PKCE(Proof Key for Code Exchange)and one-time-code exchange via your server. ## Features-🔐**PKCE Flow**:Implements OAuth 2.0 PKCE for enhanced security-🚀**Expo/React Native Ready**:Built specifically for mobile applications-🔒**Server-Side Exchange**:Secure code exchange through your backend-📱**Mobile Optimized**:Uses `expo-web-browser` for optimal mobile experience-🎯**TypeScript**:Full TypeScript support with type definitions ## Installation ```bash npm install @torio/secure-google-oauth ``` ## Peer Dependencies This package requires the following peer dependencies:-`expo-linking`-`expo-web-browser`-`react-native`-`expo` ## Usage ```typescript import{GoogleOAuth}from '@torio/secure-google-oauth'; const oauth= new GoogleOAuth({clientId:'your-google-client-id',redirectUri:'your-app-scheme:scopes:['openid','profile','email']}); const authResult=await oauth.authenticate(); const tokens=await exchangeCodeOnServer(authResult.code);``` ## Security Features-**PKCE**:Prevents authorization code interception attacks-**One-time Codes**:Codes can only be used once and expire quickly-**Server Exchange**:Sensitive token exchange happens on your secure backend ## License MIT
== FILE: package.json ==
Size: 0.84KB
Last modified: 2025-08-16 16:57:10
{"name":"@torio/secure-google-oauth","version":"0.1.0","description":"Secure mobile Google OAuth helper (PKCE + one-time-code exchange via your server) for Expo/React Native","license":"MIT","type":"module","main":"dist/index.cjs","module":"dist/index.mjs","types":"dist/index.d.ts","exports":{".":{"import":"./dist/index.mjs","require":"./dist/index.cjs","types":"./dist/index.d.ts"}},"sideEffects":false,"scripts":{"build":"tsup src/index.ts --dts --format esm,cjs --clean","dev":"tsup src/index.ts --dts --format esm,cjs --watch"},"peerDependencies":{"expo-linking":"*","expo-web-browser":"*","react-native":"*","expo":"*"},"dependencies":{},"devDependencies":{"tsup":"^8.0.1","typescript":"^5.5.4"}}
== FILE: examples/basic-usage.ts ==
Size: 2.18KB
Last modified: 2025-08-16 18:18:09
import{GoogleOAuth}from '@torio/secure-google-oauth'; const oauthConfig={clientId:'your-google-client-id.apps.googleusercontent.com',redirectUri:'yourapp:scopes:['openid','profile','email']}; const googleOAuth= new GoogleOAuth(oauthConfig);export async function authenticateWithGoogle(){ try {console.log('Starting Google OAuth flow...'); const authResult=await googleOAuth.authenticate();console.log('Authentication successful!');console.log('Authorization code:',authResult.code);console.log('State:',authResult.state);console.log('Code verifier:',authResult.codeVerifier);console.log('Scopes granted:',authResult.scopes); const serverResponse=await exchangeCodeOnServer(authResult.code,authResult.codeVerifier); return serverResponse;} catch (error){console.error('Authentication failed:',error); throw error;}}async function exchangeCodeOnServer(code:string,codeVerifier:string){ const response=await fetch('https:method:'POST',headers:{'Content-Type':'application/json',},body:JSON.stringify({code,code_verifier:codeVerifier,grant_type:'authorization_code',client_id:oauthConfig.clientId,redirect_uri:oauthConfig.redirectUri})}); if (!response.ok){ throw new Error(`Server error:${response.status}`);} return response.json();}export function updateOAuthConfig(newClientId:string){googleOAuth.updateConfig({clientId:newClientId});console.log('OAuth configuration updated');}export function getCurrentConfig(){ return googleOAuth.getConfig();}
== FILE: src/utils.ts ==
Size: 2.81KB
Last modified: 2025-08-16 18:18:09
import{PKCEParams}from './types';export function generateRandomString(length:number):string{ const charset='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~'; let result=''; if ( typeof crypto!=='undefined'&&crypto.getRandomValues){ const values= new Uint8Array(length);crypto.getRandomValues(values); for ( let i=0;i<length;i++){result+=charset[values[i]% charset.length];}} else { for ( let i=0;i<length;i++){result+=charset[Math.floor(Math.random()*charset.length)];}} return result;}async function sha256(str:string):Promise<string>{ if ( typeof crypto!=='undefined'&&crypto.subtle){ const encoder= new TextEncoder(); const data=encoder.encode(str); const hashBuffer=await crypto.subtle.digest('SHA-256',data); const hashArray=Array.from( new Uint8Array(hashBuffer)); const hashHex=hashArray.map(b=>b.toString(16).padStart(2,'0')).join(''); return btoa(hashHex).replace(/\+/g,'-').replace(/\} else { let hash=0; for ( let i=0;i<str.length;i++){ const char=str.charCodeAt(i);hash=((hash<<5)-hash)+char;hash=hash&hash;} return btoa(hash.toString()).replace(/\+/g,'-').replace(/\}}export async function generatePKCEParams():Promise<PKCEParams>{ const codeVerifier=generateRandomString(128); const codeChallenge=await sha256(codeVerifier); return {codeVerifier,codeChallenge,codeChallengeMethod:'S256'};}export function base64UrlEncode(str:string):string{ return btoa(str).replace(/\+/g,'-').replace(/\ .replace(/=/g,'');}export function parseQueryParams(url:string):Record<string,string>{ const urlObj= new URL(url); const params:Record<string,string>={};urlObj.searchParams.forEach((value,key)=>{params[key]=value;}); return params;}
== FILE: src/types.ts ==
Size: 1.44KB
Last modified: 2025-08-16 18:15:56
export interface GoogleOAuthConfig{clientId:string;redirectUri:string;scopes:string[];authEndpoint?:string;tokenEndpoint?:string;additionalParams?:Record<string,string>;}export interface PKCEParams{codeVerifier:string;codeChallenge:string;codeChallengeMethod:'S256';}export interface AuthResult{code:string;state:string;codeVerifier:string;scopes:string[];}export interface OAuthError{error:string;errorDescription?:string;errorUri?:string;state?:string;}export interface TokenResponse{accessToken:string;idToken?:string;refreshToken?:string;tokenType:string;expiresIn:number;scope?:string;}
== FILE: src/index.ts ==
Size: 0.21KB
Last modified: 2025-08-16 18:15:43
export{GoogleOAuth}from './GoogleOAuth';export type{GoogleOAuthConfig,AuthResult,PKCEParams,OAuthError}from './types';export{generatePKCEParams,generateRandomString}from './utils';
== FILE: src/GoogleOAuth.ts ==
Size: 4.23KB
Last modified: 2025-08-16 18:18:09
import*as Linking from 'expo-linking';import*as WebBrowser from 'expo-web-browser';import{GoogleOAuthConfig,AuthResult,OAuthError,PKCEParams}from './types';import{generatePKCEParams,generateRandomString,parseQueryParams}from './utils';export class GoogleOAuth{private config:GoogleOAuthConfig;private readonly GOOGLE_AUTH_ENDPOINT='https:private readonly GOOGLE_TOKEN_ENDPOINT='https:constructor(config:GoogleOAuthConfig){this.config=config;}async authenticate():Promise<AuthResult>{ try { const pkceParams=await generatePKCEParams(); const state=generateRandomString(32); const authUrl=this.buildAuthUrl(pkceParams,state); const result=await WebBrowser.openAuthSessionAsync(authUrl,this.config.redirectUri); if (result.type==='success'&&result.url){ return this.handleCallback(result.url,state,pkceParams);} else if (result.type==='cancel'){ throw new Error('Authentication cancelled by user');} else { throw new Error('Authentication failed');}} catch (error){ throw new Error(`OAuth authentication failed:${error instanceof Error ? error.message:'Unknown error'}`);}}private buildAuthUrl(pkceParams:PKCEParams,state:string):string{ const params= new URLSearchParams({client_id:this.config.clientId,redirect_uri:this.config.redirectUri,response_type:'code',scope:this.config.scopes.join(' '),state:state,code_challenge:pkceParams.codeChallenge,code_challenge_method:pkceParams.codeChallengeMethod,access_type:'offline',prompt:'consent'}); if (this.config.additionalParams){Object.entries(this.config.additionalParams).forEach(([key,value])=>{params.append(key,value);});} const endpoint=this.config.authEndpoint||this.GOOGLE_AUTH_ENDPOINT; return `${endpoint}?${params.toString()}`;}private handleCallback(url:string,expectedState:string,pkceParams:PKCEParams):AuthResult{ const params=parseQueryParams(url); if (params.error){ const error:OAuthError={error:params.error,errorDescription:params.error_description,errorUri:params.error_uri,state:params.state}; throw new Error(`OAuth error:${error.error}-${error.errorDescription||'No description'}`);} if (params.state!==expectedState){ throw new Error('State parameter mismatch-possible CSRF attack');} const code=params.code; if (!code){ throw new Error('No authorization code received');} return {code,state:expectedState,codeVerifier:pkceParams.codeVerifier,scopes:this.config.scopes};}async exchangeCodeForTokens(code:string,codeVerifier:string):Promise<never>{ throw new Error('Token exchange should be performed on your secure server,not in the client app. '+'Use the authorization code and code_verifier from the authenticate()result.');}getConfig():GoogleOAuthConfig{ return {...this.config};}updateConfig(newConfig:Partial<GoogleOAuthConfig>):void{this.config={...this.config,...newConfig};}}


================================================================================
# Additional Analysis Files


## Recent Git Changes (Patch Format)

```

```

## Recently Changed Files

```

```

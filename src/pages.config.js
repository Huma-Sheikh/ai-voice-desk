/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AIAgents from './pages/AIAgents';
import AIAgentsNew from './pages/AIAgentsNew';
import Actions from './pages/Actions';
import AgentAnalytics from './pages/AgentAnalytics';
import Analytics from './pages/Analytics';
import Appointments from './pages/Appointments';
import Billing from './pages/Billing';
import Blog from './pages/Blog';
import Calendar from './pages/Calendar';
import CallSimulator from './pages/CallSimulator';
import Calls from './pages/Calls';
import ClientDashboard from './pages/ClientDashboard';
import ClientLogin from './pages/ClientLogin';
import Contact from './pages/Contact';
import ContactSupport from './pages/ContactSupport';
import Dashboard from './pages/Dashboard';
import DemoEditor from './pages/DemoEditor';
import DemoGallery from './pages/DemoGallery';
import DemoPreview from './pages/DemoPreview';
import FAQ from './pages/FAQ';
import ForgotPassword from './pages/ForgotPassword';
import Home from './pages/Home';
import Integrations from './pages/Integrations';
import KnowledgeBaseManager from './pages/KnowledgeBaseManager';
import Leads from './pages/Leads';
import Onboarding from './pages/Onboarding';
import PhoneNumbers from './pages/PhoneNumbers';
import Pricing from './pages/Pricing';
import Product from './pages/Product';
import PublicClientLogin from './pages/PublicClientLogin';
import Settings from './pages/Settings';
import SubAccounts from './pages/SubAccounts';
import UseCases from './pages/UseCases';
import VoiceLibrary from './pages/VoiceLibrary';
import ABTesting from './pages/ABTesting';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AIAgents": AIAgents,
    "AIAgentsNew": AIAgentsNew,
    "Actions": Actions,
    "AgentAnalytics": AgentAnalytics,
    "Analytics": Analytics,
    "Appointments": Appointments,
    "Billing": Billing,
    "Blog": Blog,
    "Calendar": Calendar,
    "CallSimulator": CallSimulator,
    "Calls": Calls,
    "ClientDashboard": ClientDashboard,
    "ClientLogin": ClientLogin,
    "Contact": Contact,
    "ContactSupport": ContactSupport,
    "Dashboard": Dashboard,
    "DemoEditor": DemoEditor,
    "DemoGallery": DemoGallery,
    "DemoPreview": DemoPreview,
    "FAQ": FAQ,
    "ForgotPassword": ForgotPassword,
    "Home": Home,
    "Integrations": Integrations,
    "KnowledgeBaseManager": KnowledgeBaseManager,
    "Leads": Leads,
    "Onboarding": Onboarding,
    "PhoneNumbers": PhoneNumbers,
    "Pricing": Pricing,
    "Product": Product,
    "PublicClientLogin": PublicClientLogin,
    "Settings": Settings,
    "SubAccounts": SubAccounts,
    "UseCases": UseCases,
    "VoiceLibrary": VoiceLibrary,
    "ABTesting": ABTesting,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};
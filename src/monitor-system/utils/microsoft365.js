/*
  Microsoft 365 Integration Guide
  ================================
  This file provides the architecture to connect this Task Monitor
  system with Microsoft 365 Planner via Microsoft Graph API.

  Prerequisites:
    - Microsoft 365 Business Premium (or Pro) subscription
    - Azure AD app registration with appropriate permissions
    - Admin consent granted for Graph API scopes

  Required Graph API Permissions:
    - Tasks.ReadWrite.All         (read/write Planner tasks)
    - Group.ReadWrite.All         (access Planner plans in groups)
    - User.Read.All               (list employees)
    - OnlineMeetings.ReadWrite.All (optional, for Teams integration)

  ----------------------------------------------------------------
  1.  MICROSOFT 365 AUTHENTICATION
  ----------------------------------------------------------------

  Use MSAL (Microsoft Authentication Library) for browser-based auth:

  npm install @azure/msal-browser @azure/msal-react

  // authConfig.js
  export const msalConfig = {
    auth: {
      clientId: 'YOUR_AZURE_APP_CLIENT_ID',
      authority: 'https://login.microsoftonline.com/YOUR_TENANT_ID',
      redirectUri: window.location.origin,
    },
    cache: { cacheLocation: 'localStorage' },
  };

  export const loginRequest = {
    scopes: [
      'User.Read',
      'Tasks.ReadWrite.All',
      'Group.ReadWrite.All',
    ],
  };

  ----------------------------------------------------------------
  2.  PLANNER API - CREATE/READ PLANS & TASKS
  ----------------------------------------------------------------

  Graph API endpoint: https://graph.microsoft.com/v1.0

  // Get all plans in a group
  GET /groups/{group-id}/planner/plans

  // Create a task (bucketed by plan)
  POST /planner/tasks
  {
    "planId": "plan-id",
    "bucketId": "bucket-id",
    "title": "Task title",
    "assignments": {
      "user-id": { "@odata.type": "#microsoft.graph.plannerAssignment" }
    },
    "dueDateTime": "2026-05-20T18:00:00Z"
  }

  // Update task status (progress)
  PATCH /planner/tasks/{task-id}
  {
    "percentComplete": 50  // 0=not started, 50=in progress, 100=complete
  }
  Header: If-Match (required for Planner optimistic concurrency)

  ----------------------------------------------------------------
  3.  SYNC ARCHITECTURE
  ----------------------------------------------------------------

  ┌─────────────────────────────────────────────────────┐
  │              Task Monitor UI (React)                │
  │  Login → Auth Guard → Dashboard → Tasks → Approvals │
  └──────────────┬──────────────────────────────────────┘
                 │ MSAL Auth
                 ▼
  ┌─────────────────────────────────────────────────────┐
  │            Microsoft Graph API Service               │
  │  /users       → employee sync                       │
  │  /planner     → task CRUD                           │
  │  /groups      → plan discovery                      │
  └──────────────┬──────────────────────────────────────┘
                 │ HTTPS
                 ▼
  ┌─────────────────────────────────────────────────────┐
  │          Microsoft 365 Cloud (Graph API)             │
  │  Azure AD × Exchange × Planner × Teams              │
  └─────────────────────────────────────────────────────┘

  ----------------------------------------------------------------
  4.  SAMPLE GRAPH SERVICE (api/graphService.js)
  ----------------------------------------------------------------

  import { PublicClientApplication } from '@azure/msal-browser';
  import { msalConfig, loginRequest } from './authConfig';

  const msalInstance = new PublicClientApplication(msalConfig);

  async function getAccessToken() {
    const account = msalInstance.getAllAccounts()[0];
    const request = { ...loginRequest, account };
    const response = await msalInstance.acquireTokenSilent(request);
    return response.accessToken;
  }

  async function graphApi(endpoint, method = 'GET', body = null) {
    const token = await getAccessToken();
    const res = await fetch(`https://graph.microsoft.com/v1.0${endpoint}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : null,
    });
    if (!res.ok) throw new Error(`Graph API error: ${res.status}`);
    return res.json();
  }

  export const graph = {
    getUsers: () => graphApi('/users?$select=id,displayName,mail,userPrincipalName'),
    getPlans: (groupId) => graphApi(`/groups/${groupId}/planner/plans`),
    createTask: (task) => graphApi('/planner/tasks', 'POST', task),
    updateTask: (taskId, data, etag) =>
      graphApi(`/planner/tasks/${taskId}`, 'PATCH', data, etag),
    getTasks: (planId) => graphApi(`/planner/plans/${planId}/tasks`),
  };

  ----------------------------------------------------------------
  5.  HOOKING INTO THE APP CONTEXT
  ----------------------------------------------------------------

  In AppContext.jsx, you would add sync functions:

  const syncTasksFromPlanner = async () => {
    const planTasks = await graph.getTasks(planId);
    setTasks(planTasks.map(mapPlannerTaskToLocal));
  };

  const createTaskAndSync = async (task) => {
    const created = await graph.createTask({
      planId: selectedPlanId,
      bucketId: selectedBucketId,
      title: task.title,
      dueDateTime: task.deadline,
      assignments: { [userId]: {} },
    });
    addTask(mapPlannerTaskToLocal(created, task));
    return created;
  };

  ----------------------------------------------------------------
  6.  DEPLOYMENT CONSIDERATIONS
  ----------------------------------------------------------------

  - Register your app in Azure AD (App Registrations → New Registration)
  - Set redirect URI to your deployed app URL
  - Enable "Allow public client flows" for SPA auth
  - Grant admin consent for Tasks.ReadWrite.All
  - For production, consider a backend proxy to handle token management
    and avoid exposing client secrets in the browser.

  Resources:
    - Graph API docs: https://learn.microsoft.com/en-us/graph/api/resources/planner-overview
    - Planner reference: https://learn.microsoft.com/en-us/graph/api/resources/planner-overview
    - MSAL React: https://github.com/AzureAD/microsoft-authentication-library-for-js
*/

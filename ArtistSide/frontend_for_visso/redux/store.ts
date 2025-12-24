import { configureStore } from '@reduxjs/toolkit';

// Import your reducers here
import exampleReducer from './slices/exampleSlice';
import authReducer from './slices/authSlice';

// Import your APIs
import { userApi } from './apis/userApi';
import { orderApi } from './apis/orderApi';
import { listApi } from './apis/listApi';
import { authApi } from './apis/authApi';
import { stageApi } from './apis/stageApi';
import { workflowApi } from './apis/workflowApi';
import { externalOrderApi } from './apis/externalOrderApi';
import { workflowStageAssignmentApi } from './apis/workflowStageAssignmentApi';
import { orderCommentApi } from './apis/orderCommentApi';
import { serviceApi } from './apis/serviceApi';
import { notificationApi } from './apis/notificationApi';
import { coverImageApi } from './apis/coverImageApi';
import { uploadApi } from './apis/uploadApi';
import { stageLogApi } from './apis/stageLogApi';
import { revisionApi } from './apis/revisionApi';
import { organizationApi } from './apis/organizationApi';
import { externalUserApi } from './apis/externalUserApi';

export const store = configureStore({
  reducer: {
    // Add your slice reducers here
    example: exampleReducer,
    auth: authReducer,
    
    // Add your API reducers here
    [userApi.reducerPath]: userApi.reducer,
    [orderApi.reducerPath]: orderApi.reducer,
    [listApi.reducerPath]: listApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [stageApi.reducerPath]: stageApi.reducer,
    [workflowApi.reducerPath]: workflowApi.reducer,
    [externalOrderApi.reducerPath]: externalOrderApi.reducer,
    [workflowStageAssignmentApi.reducerPath]: workflowStageAssignmentApi.reducer,
    [orderCommentApi.reducerPath]: orderCommentApi.reducer,
    [serviceApi.reducerPath]: serviceApi.reducer,
    [notificationApi.reducerPath]: notificationApi.reducer,
    [coverImageApi.reducerPath]: coverImageApi.reducer,
    [uploadApi.reducerPath]: uploadApi.reducer,
    [stageLogApi.reducerPath]: stageLogApi.reducer,
    [revisionApi.reducerPath]: revisionApi.reducer,
    [organizationApi.reducerPath]: organizationApi.reducer,
    [externalUserApi.reducerPath]: externalUserApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      // Add RTK Query middleware here
      userApi.middleware,
      orderApi.middleware,
      listApi.middleware,
      authApi.middleware,
      stageApi.middleware,
      workflowApi.middleware,
      externalOrderApi.middleware,
      workflowStageAssignmentApi.middleware,
      orderCommentApi.middleware,
      serviceApi.middleware,
      notificationApi.middleware,
      coverImageApi.middleware,
      uploadApi.middleware,
      stageLogApi.middleware,
      revisionApi.middleware,
      organizationApi.middleware,
      externalUserApi.middleware,
    ),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
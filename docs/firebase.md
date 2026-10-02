# Firebase Deployment Guide

## Overview

Firebase Hosting with Next.js Frameworks Backend provides zero-configuration deployment of Next.js App Router applications.

## Deployment Steps

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
2. Login and initialize:
   ```bash
   firebase login
   firebase use bamboo-handicraft-bd
   ```
3. Deploy to production:
   ```bash
   firebase deploy
   ```

The `firebase.json` configuration will automatically detect Next.js App Router and deploy server functions to Google Cloud Run in `asia-south1`.

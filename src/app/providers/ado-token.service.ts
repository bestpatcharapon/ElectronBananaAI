import { Injectable, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AppConfig } from '../../environments/environment';

const axios = require('axios');
const oauth = require('axios-oauth-client');

const TOKEN_ENDPOINT = 'https://login.microsoftonline.com/' + AppConfig.tenant_id + '/oauth2/v2.0/token';

@Injectable({
    providedIn: 'root'
})
export class AdoTokenService implements OnDestroy {

    private readonly REFRESH_INTERVAL_MS = 45 * 60 * 1000;

    private refreshTimer: ReturnType<typeof setInterval> | null = null;
    private isRefreshing = false;

    constructor(private router: Router) { }

    startAutoRefresh(): void {
        this.stopAutoRefresh();

        this.refreshTimer = setInterval(async () => {
            await this.refreshAzureDevOpsToken();
        }, this.REFRESH_INTERVAL_MS);
    }

    stopAutoRefresh(): void {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
            this.refreshTimer = null;
        }
    }

    async refreshAzureDevOpsToken(): Promise<boolean> {
        if (this.isRefreshing) {
            return true;
        }

        this.isRefreshing = true;
        const key = AppConfig.environment;

        try {
            const refreshToken = window.localStorage.getItem(key + '_refreshtoken');

            if (!refreshToken) {
                console.error('No refresh token available');
                this.handleRefreshFailure();
                return false;
            }

            const getAdoToken = oauth.client(axios.create(), {
                url: TOKEN_ENDPOINT,
                grant_type: 'refresh_token',
                client_id: AppConfig.app_id,
                refresh_token: refreshToken,
                scope: AppConfig.azureDevOpsScope,
            });

            const adoAuth = await getAdoToken();

            window.localStorage.setItem(key + '_azuredevops_token', adoAuth.access_token);

            console.log('Azure DevOps token refreshed successfully');
            return true;

        } catch (error) {
            console.error('Failed to refresh Azure DevOps token:', error);
            this.handleRefreshFailure();
            return false;
        } finally {
            this.isRefreshing = false;
        }
    }

    private handleRefreshFailure(): void {
        this.stopAutoRefresh();
        console.warn('Session expired. Redirecting to login...');
        this.router.navigate(['']);
    }

    ngOnDestroy(): void {
        this.stopAutoRefresh();
    }
}
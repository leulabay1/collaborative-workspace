import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageService, Message } from '../services/message.service';
import { WorkspaceService, Workspace } from '../services/workspace.service';
import { catchError, of } from 'rxjs';

// ⚠️ CRITICAL WARNING: DO NOT USE AI TOOLS
// This assessment must be completed WITHOUT using AI tools such as Cursor, ChatGPT, 
// GitHub Copilot, or any other AI coding assistants.
// If you use AI tools to complete this assessment, you will FAIL.

// TODO: Task 1 - Implement this component
// Requirements:
// 1. Fetch workspace messages from the API endpoint: GET /api/workspaces/:workspaceId/messages
//    - You can use a hardcoded workspace ID (e.g., get the first workspace from /api/workspaces)
// 2. Display messages in a simple list format
// 3. Each message should show:
//    - Message content
//    - Author name
//    - Timestamp (formatted date/time)
//    - Message type (text, file, system)
// 4. Add loading state while fetching data
// 5. Handle error states (show error message if API call fails)
// 6. Add basic styling to make it look clean and readable
//
// Using MessageService and WorkspaceService from services/

@Component({
  selector: 'app-task1',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './task1.component.html',
  styleUrls: ['./task1.component.css'],
})
export class Task1Component implements OnInit {
  messages: Message[] = [];
  workspace: Workspace | null = null;
  loading: boolean = false;
  error: string | null = null;

  constructor(
    private messageService: MessageService,
    private workspaceService: WorkspaceService
  ) { }

  ngOnInit() {
    this.loadMessages();
  }

  loadMessages() {
    this.loading = true;
    this.error = null;

    // First, fetch workspaces to get a workspace ID
    this.workspaceService.getAllWorkspaces()
      .pipe(
        catchError(err => {
          this.loading = false;
          this.error = `Failed to fetch workspaces: ${err.message || 'Unknown error'}`;
          return of(null);
        })
      )
      .subscribe(workspacesResponse => {
        if (!workspacesResponse || !workspacesResponse.success || workspacesResponse.data.length === 0) {
          this.loading = false;
          this.error = 'No workspaces found. Please create a workspace first.';
          return;
        }

        // Use the first workspace
        const workspaceId = workspacesResponse.data[0]._id;
        this.workspace = workspacesResponse.data[0];

        // Fetch messages for this workspace
        this.messageService.getWorkspaceMessages(workspaceId)
          .pipe(
            catchError(err => {
              this.loading = false;
              this.error = `Failed to fetch messages: ${err.message || 'Unknown error'}`;
              return of(null);
            })
          )
          .subscribe(messagesResponse => {
            this.loading = false;
            if (messagesResponse && messagesResponse.success) {
              this.messages = messagesResponse.data;
            } else if (!messagesResponse) {
              // Error already handled in catchError
            } else {
              this.error = 'Failed to load messages';
            }
          });
      });
  }

  formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
}

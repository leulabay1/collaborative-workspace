import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { WorkspaceService, Workspace, CreateWorkspaceRequest } from '../services/workspace.service';
import { MessageService, SendMessageRequest } from '../services/message.service';
import { catchError, of } from 'rxjs';

// ⚠️ CRITICAL WARNING: DO NOT USE AI TOOLS
// This assessment must be completed WITHOUT using AI tools such as Cursor, ChatGPT, 
// GitHub Copilot, or any other AI coding assistants.
// If you use AI tools to complete this assessment, you will FAIL.

// TODO: Task 2 - Implement this component
// Requirements:
// 1. Create a form with the following fields:
//    - Workspace Name (text input, required)
//    - Workspace Description (textarea, optional)
//    - Workspace Type (select: public/private, default: public)
// 2. Validate the workspace name field (required)
// 3. On form submit, send POST request to /api/workspaces
// 4. After successful workspace creation, show a message input form:
//    - Message Content (textarea, required)
//    - Message Type (select: text/file/system, default: text)
// 5. Send POST request to /api/workspaces/:id/messages when sending a message
// 6. Display success/error messages for both operations
// 7. Show loading state during API calls
// 8. Reset form after successful submission
//
@Component({
  selector: 'app-task2',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task2.component.html',
  styleUrls: ['./task2.component.css'],
})
export class Task2Component implements OnInit {
  workspaceForm!: FormGroup;
  messageForm!: FormGroup;
  createdWorkspace: Workspace | null = null;
  loading: boolean = false;
  error: string | null = null;
  success: string | null = null;

  constructor(
    private fb: FormBuilder,
    private workspaceService: WorkspaceService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.initializeForms();
  }

  initializeForms() {
    this.workspaceForm = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
      type: ['public', [Validators.required]]
    });

    this.messageForm = this.fb.group({
      content: ['', [Validators.required]],
      type: ['text', [Validators.required]],
      authorName: ['User', [Validators.required]]
    });
  }

  createWorkspace() {
    if (this.workspaceForm.invalid) {
      this.markFormGroupTouched(this.workspaceForm);
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = null;

    const formValue = this.workspaceForm.value;
    const request: CreateWorkspaceRequest = {
      name: formValue.name.trim(),
      description: formValue.description?.trim() || undefined,
      type: formValue.type || 'public'
    };

    this.workspaceService.createWorkspace(request)
      .pipe(
        catchError(err => {
          this.loading = false;
          this.error = `Failed to create workspace: ${err.error?.error || err.message || 'Unknown error'}`;
          return of(null);
        })
      )
      .subscribe(response => {
        this.loading = false;
        if (response && response.success) {
          this.createdWorkspace = response.data;
          this.success = `Workspace "${response.data.name}" created successfully!`;
          this.workspaceForm.reset({ type: 'public' });
        } else {
          this.error = 'Failed to create workspace';
        }
      });
  }

  sendMessage() {
    if (this.messageForm.invalid || !this.createdWorkspace) {
      this.markFormGroupTouched(this.messageForm);
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = null;

    const formValue = this.messageForm.value;
    const request: SendMessageRequest = {
      content: formValue.content.trim(),
      type: formValue.type || 'text',
      author: {
        name: formValue.authorName.trim()
      }
    };

    this.messageService.sendMessage(this.createdWorkspace._id, request)
      .pipe(
        catchError(err => {
          this.loading = false;
          this.error = `Failed to send message: ${err.error?.error || err.message || 'Unknown error'}`;
          return of(null);
        })
      )
      .subscribe(response => {
        this.loading = false;
        if (response && response.success) {
          this.success = 'Message sent successfully!';
          this.messageForm.patchValue({
            content: '',
            type: 'text'
          });
        } else {
          this.error = 'Failed to send message';
        }
        this.messageForm.reset({ type: 'text', authorName: 'User' });
      });
  }

  resetForms() {
    this.createdWorkspace = null;
    this.success = null;
    this.error = null;
    this.workspaceForm.reset({ type: 'public' });
    this.messageForm.reset({ type: 'text', authorName: 'User' });
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}

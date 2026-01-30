/**
 * Task Tools
 *
 * MCP tools for Box task management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { BoxClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all task-related tools
 */
export function registerTaskTools(server: McpServer, client: BoxClient): void {
  // ===========================================================================
  // Get Task
  // ===========================================================================
  server.tool(
    'box_get_task',
    `Get details about a specific task.

Args:
  - taskId: The ID of the task
  - format: Response format ('json' or 'markdown')

Returns:
  Task details including message, due date, assignments, and status.`,
    {
      taskId: z.string().describe('The ID of the task'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ taskId, format }) => {
      try {
        const task = await client.getTask(taskId);
        return formatResponse(task, format, 'task');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Task
  // ===========================================================================
  server.tool(
    'box_create_task',
    `Create a task on a file.

Args:
  - fileId: The ID of the file to create task on
  - action: Task action type ('review' or 'complete')
  - message: Optional message/instructions for the task
  - dueAt: Due date in ISO 8601 format
  - completionRule: How task is completed ('all_assignees' or 'any_assignee')

Returns:
  The created task object.`,
    {
      fileId: z.string().describe('The ID of the file'),
      action: z.enum(['review', 'complete']).default('review').describe('Task action type'),
      message: z.string().optional().describe('Message/instructions for the task'),
      dueAt: z.string().optional().describe('Due date in ISO 8601 format'),
      completionRule: z.enum(['all_assignees', 'any_assignee']).optional().describe('How task is completed'),
    },
    async ({ fileId, action, message, dueAt, completionRule }) => {
      try {
        const task = await client.createTask(fileId, {
          action,
          message,
          due_at: dueAt,
          completion_rule: completionRule,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Task created', task }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Task
  // ===========================================================================
  server.tool(
    'box_update_task',
    `Update an existing task.

Args:
  - taskId: The ID of the task to update
  - action: Task action type ('review' or 'complete')
  - message: New message/instructions
  - dueAt: New due date in ISO 8601 format
  - completionRule: How task is completed

Returns:
  The updated task object.`,
    {
      taskId: z.string().describe('The ID of the task to update'),
      action: z.enum(['review', 'complete']).optional().describe('Task action type'),
      message: z.string().optional().describe('New message/instructions'),
      dueAt: z.string().optional().describe('New due date in ISO 8601 format'),
      completionRule: z.enum(['all_assignees', 'any_assignee']).optional().describe('How task is completed'),
    },
    async ({ taskId, action, message, dueAt, completionRule }) => {
      try {
        const task = await client.updateTask(taskId, {
          action,
          message,
          due_at: dueAt,
          completion_rule: completionRule,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Task updated', task }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Task
  // ===========================================================================
  server.tool(
    'box_delete_task',
    `Delete a task.

Args:
  - taskId: The ID of the task to delete

Returns:
  Confirmation of deletion.`,
    {
      taskId: z.string().describe('The ID of the task to delete'),
    },
    async ({ taskId }) => {
      try {
        await client.deleteTask(taskId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Task ${taskId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Task Assignments
  // ===========================================================================
  server.tool(
    'box_get_task_assignments',
    `Get all assignments for a task.

Args:
  - taskId: The ID of the task
  - format: Response format ('json' or 'markdown')

Returns:
  List of task assignments.`,
    {
      taskId: z.string().describe('The ID of the task'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ taskId, format }) => {
      try {
        const assignments = await client.getTaskAssignments(taskId);
        return formatResponse(assignments, format, 'task_assignments');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Task Assignment
  // ===========================================================================
  server.tool(
    'box_get_task_assignment',
    `Get details about a specific task assignment.

Args:
  - assignmentId: The ID of the task assignment
  - format: Response format ('json' or 'markdown')

Returns:
  Task assignment details.`,
    {
      assignmentId: z.string().describe('The ID of the task assignment'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ assignmentId, format }) => {
      try {
        const assignment = await client.getTaskAssignment(assignmentId);
        return formatResponse(assignment, format, 'task_assignment');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Task Assignment
  // ===========================================================================
  server.tool(
    'box_create_task_assignment',
    `Assign a task to a user.

Args:
  - taskId: The ID of the task
  - userId: The ID of the user to assign

Returns:
  The created task assignment.`,
    {
      taskId: z.string().describe('The ID of the task'),
      userId: z.string().describe('The ID of the user to assign'),
    },
    async ({ taskId, userId }) => {
      try {
        const assignment = await client.createTaskAssignment(taskId, userId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Task assigned', assignment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Task Assignment
  // ===========================================================================
  server.tool(
    'box_update_task_assignment',
    `Update a task assignment (e.g., mark as complete).

Args:
  - assignmentId: The ID of the task assignment
  - message: Optional message/comment
  - resolutionState: Resolution state ('completed', 'incomplete', 'approved', 'rejected')

Returns:
  The updated task assignment.`,
    {
      assignmentId: z.string().describe('The ID of the task assignment'),
      message: z.string().optional().describe('Optional message/comment'),
      resolutionState: z.enum(['completed', 'incomplete', 'approved', 'rejected']).optional().describe('Resolution state'),
    },
    async ({ assignmentId, message, resolutionState }) => {
      try {
        const assignment = await client.updateTaskAssignment(assignmentId, {
          message,
          resolution_state: resolutionState,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Assignment updated', assignment }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Task Assignment
  // ===========================================================================
  server.tool(
    'box_delete_task_assignment',
    `Remove a task assignment.

Args:
  - assignmentId: The ID of the task assignment to remove

Returns:
  Confirmation of removal.`,
    {
      assignmentId: z.string().describe('The ID of the task assignment to remove'),
    },
    async ({ assignmentId }) => {
      try {
        await client.deleteTaskAssignment(assignmentId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Assignment ${assignmentId} removed` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}

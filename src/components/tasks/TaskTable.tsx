import Link from "next/link";
import { Table } from "@/components/ui/Table";
import { DueDate, PriorityBadge, StatusBadge } from "@/components/tasks/badges";
import type { Task } from "@/types/task";

export function TaskTable({ tasks, today }: { tasks: Task[]; today: string }) {
  return (
    <Table label="Tasks">
      <thead className="border-b border-border">
        <tr>
          <Table.Header>Title</Table.Header>
          <Table.Header>Status</Table.Header>
          <Table.Header>Priority</Table.Header>
          <Table.Header>Assignee</Table.Header>
          <Table.Header>Due date</Table.Header>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => (
          <Table.Row key={task.id}>
            <Table.Cell className="min-w-56">
              <Link
                href={`/tasks/${task.id}`}
                className="font-medium hover:text-brand-text hover:underline"
              >
                {task.title}
              </Link>
            </Table.Cell>
            <Table.Cell>
              <StatusBadge status={task.status} />
            </Table.Cell>
            <Table.Cell>
              <PriorityBadge priority={task.priority} />
            </Table.Cell>
            <Table.Cell className="whitespace-nowrap">
              {task.assignee || <span className="text-muted">Unassigned</span>}
            </Table.Cell>
            <Table.Cell className="whitespace-nowrap">
              <DueDate task={task} today={today} />
            </Table.Cell>
          </Table.Row>
        ))}
      </tbody>
    </Table>
  );
}

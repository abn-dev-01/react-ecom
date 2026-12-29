import { Table } from "@/components/ui/Table";
import { AssigneeName } from "@/components/tasks/AssigneeName";
import { TaskLink } from "@/components/tasks/TaskLink";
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
              <TaskLink task={task} />
            </Table.Cell>
            <Table.Cell>
              <StatusBadge status={task.status} />
            </Table.Cell>
            <Table.Cell>
              <PriorityBadge priority={task.priority} />
            </Table.Cell>
            <Table.Cell className="whitespace-nowrap">
              <AssigneeName assignee={task.assignee} />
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

import { Task } from 'src/types/task';
import { deepCopy } from 'src/lib/utils/deep-copy';
import { tasks } from './data';

type GetTasksRequest = {
  filters?: {
    summary?: boolean;
    my_tasks?: boolean;
    all?: boolean;
    upcoming?: boolean;
    overdue?: boolean;
    completed?: boolean;
  };
};

type GetTasksResponse = Promise<{
  data: Task[];
}>;

function sortByType(tasks: Task[]) {
  tasks.sort((a, b) => {
    if (a.type === 'Relocation' && b.type === 'Site Acquisition') return -1;
    else if (a.type === 'Site Acquisition' && b.type === 'Relocation') return 1;
    else return 0;
  });
}

class TasksApi {
  getTasks(request: GetTasksRequest = {}): GetTasksResponse {
    const { filters } = request;

    let data = deepCopy(tasks) as Task[];

    if (typeof filters !== 'undefined') {
      data = data.filter((task) => {
        if (typeof filters.summary !== 'undefined') {
          if (task.summary !== filters.summary) return false;
        }
        if (typeof filters.my_tasks !== 'undefined') {
          if (task.my_tasks !== filters.my_tasks) return false;
        }
        if (typeof filters.all !== 'undefined') {
          if (task.all !== filters.all) return false;
        }
        if (typeof filters.upcoming !== 'undefined') {
          if (task.upcoming !== filters.upcoming) return false;
        }
        if (typeof filters.overdue !== 'undefined') {
          if (task.overdue !== filters.overdue) return false;
        }
        if (typeof filters.completed !== 'undefined') {
          if (task.completed !== filters.completed) return false;
        }
        return true;
      });
    }

    sortByType(data);
    return Promise.resolve({
      data,
    });
  }
}

export const tasksApi = new TasksApi();

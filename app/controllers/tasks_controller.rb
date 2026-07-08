class TasksController < ApplicationController

  before_action :authorize_request

  def index
    tasks = @current_user.tasks
    render json: tasks
  end

  def create
    task = @current_user.tasks.new(task_params)

    if task.save
      render json: task, status: :created
    else
      render json: task.errors, status: :unprocessable_entity
    end
  end

  def update
    task = @current_user.tasks.find(params[:id])

    if task.update(task_params)
      render json: task
    else
      render json: task.errors, status: :unprocessable_entity
    end
  end

  def destroy
    task = @current_user.tasks.find(params[:id])

    task.destroy

    render json: {
      message: "Task deleted successfully"
    }
  end

  private

  def task_params
    params.permit(:title, :description, :completed, :due_date)
  end
end
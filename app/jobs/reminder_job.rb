class ReminderJob < ApplicationJob
  queue_as :default

  def perform

    tasks = Task.where(completed: false)

    tasks.each do |task|

      if task.due_date.present?

        puts "Reminder: #{task.title} is due soon!"

      end
    end
  end
end
import { Header } from '@/components/layout/Header'
import { NewPatientForm } from '@/components/forms/NewPatientForm'

export default function NewPatientPage() {
  return (
    <>
      <Header title="Add New Patient" description="Create a patient record and log their Day 1 appointment" />
      <div className="flex-1 p-6 max-w-3xl">
        <NewPatientForm />
      </div>
    </>
  )
}

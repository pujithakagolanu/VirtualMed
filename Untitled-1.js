import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Video, FileText, Calendar, User } from "lucide-react";
import { motion } from "framer-motion";

export default function GoldMedicalApp() {
  const [activeTab, setActiveTab] = useState("home");

  const renderContent = () => {
    switch (activeTab) {
      case "appointments":
        return (
          <Card className="bg-yellow-100 shadow-xl rounded-2xl p-6">
            <CardContent>
              <h2 className="text-2xl font-bold text-yellow-800 mb-4">Book Appointment</h2>
              <Input placeholder="Patient Name" className="mb-3" />
              <Input type="date" className="mb-3" />
              <Input type="time" className="mb-3" />
              <Button className="bg-yellow-600 hover:bg-yellow-700 text-white w-full">Confirm Booking</Button>
            </CardContent>
          </Card>
        );
      case "consultation":
        return (
          <Card className="bg-yellow-100 shadow-xl rounded-2xl p-6">
            <CardContent>
              <h2 className="text-2xl font-bold text-yellow-800 mb-4">Virtual Consultation</h2>
              <div className="bg-yellow-200 h-64 flex items-center justify-center rounded-xl mb-4">
                <Video size={48} className="text-yellow-700" />
              </div>
              <Button className="bg-yellow-600 hover:bg-yellow-700 text-white w-full">Start Video Call</Button>
            </CardContent>
          </Card>
        );
      case "records":
        return (
          <Card className="bg-yellow-100 shadow-xl rounded-2xl p-6">
            <CardContent>
              <h2 className="text-2xl font-bold text-yellow-800 mb-4">Medical Records</h2>
              <ul className="list-disc pl-5 text-yellow-900">
                <li>Blood Test Report - Jan 2026</li>
                <li>X-Ray Report - Feb 2026</li>
                <li>E-Prescription - Dr. Smith</li>
              </ul>
              <Button className="bg-yellow-600 hover:bg-yellow-700 text-white w-full mt-4">Download Reports</Button>
            </CardContent>
          </Card>
        );
      case "prescription":
        return (
          <Card className="bg-yellow-100 shadow-xl rounded-2xl p-6">
            <CardContent>
              <h2 className="text-2xl font-bold text-yellow-800 mb-4">E-Prescription</h2>
              <Textarea placeholder="Doctor writes prescription here..." className="mb-3" />
              <Button className="bg-yellow-600 hover:bg-yellow-700 text-white w-full">Save Prescription</Button>
            </CardContent>
          </Card>
        );
      default:
        return (
          <div className="text-center text-yellow-800">
            <h1 className="text-4xl font-bold mb-4">Gold Virtual Medical System</h1>
            <p className="text-lg">Book appointments, consult doctors online, access records and receive e-prescriptions securely.</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-600 p-6">
      <nav className="flex justify-between items-center bg-yellow-200 p-4 rounded-2xl shadow-xl mb-6">
        <h1 className="text-2xl font-bold text-yellow-800">MedGold</h1>
        <div className="flex gap-4">
          <Button variant="ghost" onClick={() => setActiveTab("home")}><User /> Home</Button>
          <Button variant="ghost" onClick={() => setActiveTab("appointments")}><Calendar /> Appointments</Button>
          <Button variant="ghost" onClick={() => setActiveTab("consultation")}><Video /> Consultation</Button>
          <Button variant="ghost" onClick={() => setActiveTab("records")}><FileText /> Records</Button>
          <Button variant="ghost" onClick={() => setActiveTab("prescription")}><FileText /> Prescription</Button>
        </div>
      </nav>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-3xl mx-auto"
      >
        {renderContent()}
      </motion.div>
    </div>
  );
}

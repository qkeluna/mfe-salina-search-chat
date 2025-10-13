export interface DummyFile {
  file_id: string;
  file_name: string;
  file_type: string;
  content: string;
  version?: number;
  file_size?: number; // in bytes
  date_generated?: string; // format: "yyyy-MM-dd HH:mm:ss"
}

// Mock data with structured content
export const dummyFiles: DummyFile[] = [
  {
    file_id: '1',
    file_name: 'Marketing Strategy Document',
    file_type:
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    content: `
      <div class="flex flex-col spacex-x-[24px]">
        <div class="flex flex-col spacex-x-[10px]">
          <h1 class="font-black text-[20px]">Executive Summary</h1>
          <p class="font-normal text-[16px] mt-2">
            This comprehensive marketing strategy outlines the approach for launching and positioning an eco-friendly water bottle in the sustainable consumer goods market. The strategy focuses on environmental consciousness, health benefits, and lifestyle alignment to capture market share in the growing eco-friendly products sector.
          </p>
        <div/>
        <div class="flex flex-col spacex-x-[10px]">
          <h2 class="font-bold text-[18px] mt-4">Primary Target: Eco-Conscious Millennials & Gen Z (Ages 22-40)</h2>
          <ul class="list-disc pl-6 mt-2 font-normal text-[16px]">
            <li>Household income: $40,000-$80,000</li>
            <li>Values sustainability and environmental responsibility</li>
            <li>Active on social media platforms</li>
            <li>Willing to pay premium for eco-friendly products</li>
            <li>Health and fitness oriented</li>
          </ul>
        <div/>
      </div>
      `,
    version: 1,
    file_size: 300000,
    date_generated: '2025-08-27 10:00:00',
  },
];

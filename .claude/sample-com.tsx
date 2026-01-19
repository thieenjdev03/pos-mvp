import { IconBan, IconCheckCircle, IconCritical } from '@app/icons'
import * as Accordion from '@radix-ui/react-accordion'
import { ChevronDownIcon } from '@radix-ui/react-icons'
import React, { useState } from 'react'
import MessageBar from '../message-bar'

interface MedicationsGuidance {
  class_name: string
  avoid: string[]
  use_with_caution: string[]
  standard_use: string[]
  class_summary: string
}

interface MedicationGuidanceProps {
  medication_guidance_overview?: MedicationsGuidance[]
}

const MedicationGuidance: React.FC<MedicationGuidanceProps> = ({ medication_guidance_overview }) => {
  const [activeKey, setActiveKey] = useState<string>('')

  return (
    <div className="medications-guidance">
      <div className="medications-guidance-header">
        Medication Guidance Overview
      </div>

      <Accordion.Root
        type="single"
        collapsible
        value={activeKey}
        onValueChange={setActiveKey}
        className="accordion-root"
      >
        {medication_guidance_overview?.map((group, index) => (
          <Accordion.Item
            key={index}
            value={index.toString()}
            className="accordion-item"
          >
            <Accordion.Header className="accordion-header">
              <Accordion.Trigger className="accordion-trigger">
                {group.class_name}
                <ChevronDownIcon className="accordion-chevron" aria-hidden />
              </Accordion.Trigger>
            </Accordion.Header>

            <Accordion.Content className="accordion-content">
              <div className="accordion-content-inner">
                <table className="medications-guidance-table">
                  <tbody>
                    <tr>
                      <th className="avoid">
                        <IconBan />
                        {' '}
                        Avoid
                      </th>
                      <td>
                        <ul>
                          {group?.avoid?.length > 0
                            ? group.avoid.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))
                            : <li className="none">None</li>}
                        </ul>
                      </td>
                    </tr>

                    <tr>
                      <th className="use-with-caution">
                        <IconCritical />
                        {' '}
                        Use with Caution
                      </th>
                      <td>
                        <ul>
                          {group?.use_with_caution?.length > 0
                            ? group.use_with_caution.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))
                            : <li className="none">None</li>}
                        </ul>
                      </td>
                    </tr>

                    <tr>
                      <th className="standard-use">
                        <IconCheckCircle />
                        {' '}
                        Standard Use
                      </th>
                      <td>
                        <ul>
                          {group?.standard_use?.length > 0
                            ? group.standard_use.map((item, idx) => (
                                <li key={idx}>{item}</li>
                              ))
                            : <li className="none">None</li>}
                        </ul>
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="medications-guidance-summary">
                  <div className="medications-guidance-summary__label">Summary:</div>
                  <div className="medications-guidance-summary__text">{group.class_summary}</div>
                </div>
              </div>
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>

      <MessageBar
        category="error"
        title="This report is for informational purposes only, not a medical diagnosis. Do not make medical decisions based solely on it; discuss results with your healthcare provider (who may order confirmatory tests) and seek immediate care for urgent symptoms."
      />
    </div>
  )
}

export default MedicationGuidance

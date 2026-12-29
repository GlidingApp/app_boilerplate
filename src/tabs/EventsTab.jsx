import { Alert, Button, Space, Switch, Table, Tag, Typography } from "antd";
import { useEffect, useRef, useState } from "react";
import { JsonView } from "../components/JsonView.jsx";

/** The live events. A scope has the name of its event, system events need none and always arrive. */
const EVENT_INFO = [
  { name: "theme.changed", system: true },
  { name: "flights.subscribe", feed: true },
];

const MAX_EVENTS = 100;

/** Live events: choose what to subscribe to (default off), the events that arrive are listed below. */
export function EventsTab({ app }) {
  const { init } = app;
  const [on, setOn] = useState({});
  const [events, setEvents] = useState([]);
  const counter = useRef(0);

  const add = (name, data) => {
    counter.current += 1;
    setEvents((list) =>
      [{ key: counter.current, at: new Date(), name, data }, ...list].slice(
        0,
        MAX_EVENTS,
      ),
    );
  };

  const rows = EVENT_INFO.map((event) => ({
    ...event,
    // a system event has no scope, otherwise the scope has the name of the event
    asked: event.system
      ? null
      : (init.manifest?.scopes || []).some((s) => s.name === event.name),
    granted: event.system ? null : event.name in (init.scopes || {}),
    here: !event.feed || (init.available || []).includes(event.name),
  }));

  const active = rows
    .filter((row) => on[row.name] && row.here)
    .map((row) => row.name)
    .join(",");
  useEffect(() => {
    const stops = active
      .split(",")
      .filter(Boolean)
      .map((name) => app.subscribe(name, (data) => add(name, data)));
    return () => stops.forEach((stop) => stop());
  }, [active, app]);

  const yesNo = (value) =>
    value === null ? (
      <Tag color="blue">system, always</Tag>
    ) : value ? (
      <Tag color="green">yes</Tag>
    ) : (
      <Tag color="red">no</Tag>
    );

  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <div>
        <Typography.Title level={5} style={{ marginTop: 0 }}>
          Events:
        </Typography.Title>
        <Table
          size="small"
          pagination={false}
          tableLayout="fixed"
          rowKey="name"
          dataSource={rows}
          columns={[
            {
              title: "Event (scope)",
              dataIndex: "name",
              width: 180,
              render: (name) => (
                <code style={{ whiteSpace: "nowrap" }}>{name}</code>
              ),
            },
            { title: "Asked", dataIndex: "asked", render: yesNo },
            { title: "Granted", dataIndex: "granted", render: yesNo },
            {
              title: "Here",
              dataIndex: "here",
              render: (here) =>
                here ? (
                  <Tag color="green">yes</Tag>
                ) : (
                  <Tag color="orange">not at this place</Tag>
                ),
            },
            {
              title: "Subscribe",
              render: (_, row) => (
                <Switch
                  size="small"
                  checked={!!on[row.name] && row.here}
                  disabled={!row.here}
                  onChange={(value) =>
                    setOn((s) => ({ ...s, [row.name]: value }))
                  }
                />
              ),
            },
          ]}
        />
      </div>
      <Alert
        type="info"
        showIcon
        message="Events arrive only while the app is open."
      />
      <div>
        <Typography.Title level={5} style={{ marginTop: 0 }}>
          Events received
        </Typography.Title>
      </div>
      <Table
        size="small"
        pagination={false}
        tableLayout="fixed"
        rowKey="key"
        dataSource={events}
        locale={{ emptyText: "No events yet" }}
        columns={[
          {
            title: "Time",
            dataIndex: "at",
            render: (at) => at.toLocaleTimeString(),
          },
          {
            title: "Event",
            dataIndex: "name",
            width: 200,
            render: (name) => (
              <code style={{ whiteSpace: "nowrap" }}>{name}</code>
            ),
          },
        ]}
        expandable={{
          expandedRowRender: (event) => (
            <JsonView value={event.data} maxHeight={240} />
          ),
        }}
      />
    </Space>
  );
}

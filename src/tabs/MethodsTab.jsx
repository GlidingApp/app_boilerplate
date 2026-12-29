import { CaretRightOutlined } from "@ant-design/icons";
import { Button, Input, Space, Switch, Table, Tag, Typography } from "antd";
import { useState } from "react";
import { JsonView } from "../components/JsonView.jsx";

const date = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

/**
 * The methods of API version 1. A scope has the name of its method: the right to call it.
 * `params` gives a starting point for the Run button, `paged` methods can be fetched with requestAll.
 */
const METHODS = [
  { name: "club.read", params: () => ({}) },
  { name: "day.read", params: () => ({ date: date() }) },
  { name: "fleet.read", params: () => ({}) },
  { name: "me.name", params: () => ({}) },
  { name: "me.profile", params: () => ({}) },
  { name: "me.recency", params: () => ({}) },
  { name: "members.names", params: () => ({}) },
  { name: "members.contact", params: () => ({}) },
  { name: "flights.current", params: () => ({}) },
  {
    name: "flights.view",
    paged: true,
    params: () => ({ filter: { date_from: date(-7), date_to: date() } }),
  },
  {
    name: "flights.own",
    paged: true,
    params: () => ({ filter: { date_from: date(-7), date_to: date() } }),
  },
  { name: "signups.current", params: () => ({}) },
  { name: "signups.view", params: () => ({ date: date() }) },
];

/** What the request will give, worked out from `init` the way GlidingApp checks it: scope first, then place. */
function predict(method, init) {
  if (!(method.name in (init.scopes || {}))) return "scope_missing";
  if (!(init.available || []).includes(method.name))
    return "method_unavailable";
  return "ok";
}

const EXPECTED = {
  ok: { color: "green", text: "allowed" },
  scope_missing: { color: "red", text: "scope_missing" },
  method_unavailable: { color: "orange", text: "method_unavailable" },
};

/** Fire every method and see what GlidingApp answers: the result, or the error code. */
export function MethodsTab({ app }) {
  const { init } = app;
  const asked = (method) =>
    (init.manifest?.scopes || []).find((scope) => scope.name === method.name);
  const [runs, setRuns] = useState({});
  const [params, setParams] = useState(() =>
    Object.fromEntries(
      METHODS.map((m) => [m.name, JSON.stringify(m.params(), null, 2)]),
    ),
  );
  const [paged, setPaged] = useState({});

  const run = async (method) => {
    let parsed;
    try {
      parsed = JSON.parse(params[method.name] || "{}");
    } catch (err) {
      setRuns((r) => ({
        ...r,
        [method.name]: {
          error: { code: "invalid_json", message: err.message },
        },
      }));
      return;
    }
    setRuns((r) => ({ ...r, [method.name]: { busy: true } }));
    const started = performance.now();
    try {
      const result = paged[method.name]
        ? await app.requestAll(method.name, parsed)
        : await app.request(method.name, parsed);
      setRuns((r) => ({
        ...r,
        [method.name]: { result, ms: Math.round(performance.now() - started) },
      }));
    } catch (error) {
      setRuns((r) => ({
        ...r,
        [method.name]: {
          error: { code: error.code, message: error.message },
          ms: Math.round(performance.now() - started),
        },
      }));
    }
  };

  const columns = [
    {
      title: "Method (scope)",
      dataIndex: "name",
      render: (name) => <code>{name}</code>,
    },
    {
      title: "Asked identity",
      render: (_, method) =>
        (asked(method)?.identity || []).join(", ") ||
        (asked(method) ? "yes" : "-"),
    },
    {
      title: "Granted",
      render: (_, method) =>
        method.name in (init.scopes || {}) ? (
          <Tag color="green">
            {typeof init.scopes[method.name] === "string"
              ? init.scopes[method.name]
              : "yes"}
          </Tag>
        ) : (
          <Tag color="red">no</Tag>
        ),
    },
    {
      title: "Expected",
      render: (_, method) => {
        const expected = EXPECTED[predict(method, init)];
        return <Tag color={expected.color}>{expected.text}</Tag>;
      },
    },
    {
      title: "Answer",
      render: (_, method) => {
        const result = runs[method.name];
        if (!result) return "-";
        if (result.busy) return "...";
        return result.error ? (
          <Tag color="red">{result.error.code}</Tag>
        ) : (
          <Tag color="green">ok, {result.ms} ms</Tag>
        );
      },
    },
    {
      title: "",
      render: (_, method) => (
        <Button
          size="small"
          icon={<CaretRightOutlined />}
          loading={runs[method.name]?.busy}
          onClick={() => run(method)}
        >
          Run
        </Button>
      ),
    },
  ];

  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Typography.Title level={5} style={{ marginTop: 0 }}>
        Methods:
      </Typography.Title>
      <Table
        size="small"
        pagination={false}
        rowKey="name"
        dataSource={METHODS}
        columns={columns}
        expandable={{
          expandRowByClick: false,
          expandedRowRender: (method) => (
            <Space direction="vertical" style={{ width: "100%" }}>
              <div>
                <b>params</b>
                {method.paged && (
                  <span style={{ marginLeft: 12 }}>
                    <Switch
                      size="small"
                      checked={!!paged[method.name]}
                      onChange={(on) =>
                        setPaged((p) => ({ ...p, [method.name]: on }))
                      }
                    />{" "}
                    all pages (requestAll)
                  </span>
                )}
                <Input.TextArea
                  rows={4}
                  spellCheck={false}
                  style={{ fontFamily: "monospace", marginTop: 4 }}
                  value={params[method.name]}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, [method.name]: e.target.value }))
                  }
                />
              </div>
              {runs[method.name] && !runs[method.name].busy && (
                <div>
                  <b>{runs[method.name].error ? "error" : "result"}</b>
                  <JsonView
                    value={runs[method.name].error || runs[method.name].result}
                  />
                </div>
              )}
            </Space>
          ),
        }}
      />
    </Space>
  );
}
